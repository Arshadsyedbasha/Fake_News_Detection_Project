const express = require('express');
const { body, validationResult } = require('express-validator');
const Subscription = require('../models/Subscription');
const User = require('../models/User');
const { sendMail } = require('../services/mailer');
const { auth, adminAuth } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/subscription/status
// @desc    Check subscription status by auth token or query email
// @access  Mixed (Public by email, Private by token)
router.get('/status', async (req, res) => {
  try {
    const { email: queryEmail } = req.query;

    let subscription = null;

    if (queryEmail) {
      // Lookup by explicit email
      subscription = await Subscription.findByEmail(queryEmail);
    } else {
      // Try to infer from bearer token
      const authHeader = req.header('Authorization');
      if (authHeader && authHeader.startsWith('Bearer ')) {
        try {
          const jwt = require('jsonwebtoken');
          const token = authHeader.substring(7);
          const decoded = jwt.verify(token, process.env.JWT_SECRET);

          // Prefer subscription linked to userId
          subscription = await Subscription.findOne({ where: { userId: decoded.userId } });

          // Fallback to user's email if no linked subscription
          if (!subscription) {
            const user = await User.findByPk(decoded.userId);
            if (user && user.email) {
              subscription = await Subscription.findByEmail(user.email);
            }
          }
        } catch (e) {
          // Ignore token errors for status check
        }
      }
    }

    if (!subscription) {
      return res.status(404).json({ success: false, message: 'Subscription not found' });
    }

    const frequency = (subscription.preferences && subscription.preferences.frequency) || 'daily';
    const categories = (subscription.preferences && subscription.preferences.categories) || [];

    return res.json({
      success: true,
      status: {
        email: subscription.email,
        isActive: !!subscription.isActive,
        frequency,
        categories,
        subscribedAt: subscription.subscribedAt,
        unsubscribedAt: subscription.unsubscribedAt || null
      }
    });
  } catch (error) {
    console.error('Get subscription status error:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch subscription status' });
  }
});

// @route   POST /api/subscription/subscribe
// @desc    Subscribe to newsletter
// @access  Public
router.post('/subscribe', [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please enter a valid email address'),
  body('frequency')
    .optional()
    .isIn(['daily', 'weekly', 'monthly'])
    .withMessage('Frequency must be daily, weekly, or monthly'),
  body('categories')
    .optional()
    .isArray()
    .withMessage('Categories must be an array'),
  body('phoneNumber')
    .optional()
    .matches(/^[\+]?[1-9][\d]{0,15}$/)
    .withMessage('Please enter a valid phone number')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { email, frequency = 'daily', categories = [], phoneNumber } = req.body;

    // Check if subscription already exists (Sequelize)
    let subscription = await Subscription.findByEmail(email);

    if (subscription) {
      // Update existing subscription
      subscription.isActive = true;
      subscription.phoneNumber = phoneNumber || subscription.phoneNumber;
      subscription.preferences = Object.assign({}, subscription.preferences || {}, { 
        frequency, 
        categories,
        smsEnabled: !!phoneNumber,
        emailEnabled: true
      });
      subscription.subscribedAt = new Date();
      subscription.unsubscribedAt = null;
      await subscription.save();
    } else {
      // Create new subscription (Sequelize)
      subscription = await Subscription.create({
        email: email.toLowerCase(),
        phoneNumber: phoneNumber || null,
        isActive: true,
        subscriptionType: 'newsletter',
        preferences: {
          frequency,
          categories,
          smsEnabled: !!phoneNumber,
          emailEnabled: true
        },
        source: 'website'
      });
    }

    // If user is authenticated, link subscription to user
    const authHeader = req.header('Authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
      try {
        const jwt = require('jsonwebtoken');
        const token = authHeader.substring(7);
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findByPk(decoded.userId);

        if (user) {
          subscription.userId = user.id;
          await subscription.save();

          // Update user subscription status stored in JSON column
          user.subscription = Object.assign({}, user.subscription || {}, {
            isActive: true,
            subscribedAt: new Date(),
            emailFrequency: frequency
          });
          await user.save();
        }
      } catch (error) {
        // Ignore token errors for public subscription
        console.log('Token verification failed for subscription:', error.message);
      }
    }

    // Send a welcome email when subscription is created/updated
    try {
      const subject = 'Welcome to FND Newsletter';
      const html = `<p>Thanks for subscribing to the FND daily newsletter.</p><p>You will receive regular updates as per your preference: <strong>${frequency}</strong>.</p>`;
      await sendMail({ to: subscription.email, subject, html });
    } catch (mailErr) {
      console.error('Failed to send welcome email:', mailErr && mailErr.message ? mailErr.message : mailErr);
    }

    res.status(201).json({
      success: true,
      message: 'Successfully subscribed to newsletter',
      subscription: {
        email: subscription.email,
        frequency: subscription.preferences.frequency,
        categories: subscription.preferences.categories,
        subscribedAt: subscription.subscribedAt
      }
    });

  } catch (error) {
    const msg = (error && (error.message || error.name)) || 'Unknown error';
    // Handle duplicate email gracefully
    if (error && error.name === 'SequelizeUniqueConstraintError') {
      return res.status(200).json({
        success: true,
        message: 'Already subscribed',
      });
    }
    console.error('Subscribe error:', msg);
    res.status(500).json({
      success: false,
      message: `Failed to subscribe to newsletter: ${msg}`
    });
  }
});

// Test route to trigger sending newsletters immediately (Admin only in prod)
router.post('/send-test', adminAuth, async (req, res) => {
  try {
    const { sendNewsletters } = require('../jobs/newsletterJob');
    await sendNewsletters('daily');
    res.json({ success: true, message: 'Newsletter job triggered' });
  } catch (err) {
    console.error('Trigger newsletter error:', err);
    res.status(500).json({ success: false, message: 'Failed to trigger newsletter' });
  }
});

// Admin preview route: returns rendered newsletter HTML without sending
router.get('/preview', adminAuth, async (req, res) => {
  try {
    const NewsService = require('../services/newsUpdateService');
    const items = await NewsService.getLatestItems({ limit: 10 });

    const renderNewsletterHtml = (items) => {
      const list = (items || []).map(i => `<li><a href="${i.url}" target="_blank">${i.title}</a><p>${i.description || ''}</p></li>`).join('');
      return `
        <h1>Your daily FND news</h1>
        <p>Here are today's top items</p>
        <ul>${list}</ul>
        <p>If you no longer wish to receive these emails, <em>use your unsubscribe link</em></p>
      `;
    };

    const html = renderNewsletterHtml(items || []);
    res.json({ success: true, html });
  } catch (err) {
    console.error('Preview newsletter error:', err);
    res.status(500).json({ success: false, message: 'Failed to render preview' });
  }
});

// @route   POST /api/subscription/unsubscribe
// @desc    Unsubscribe from newsletter
// @access  Public
router.post('/unsubscribe', [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please enter a valid email address')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { email } = req.body;

    const subscription = await Subscription.findByEmail(email);

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: 'Email not found in subscription list'
      });
    }

    await subscription.unsubscribe();

    // If user is authenticated, update user subscription status
    const authHeader = req.header('Authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
      try {
        const jwt = require('jsonwebtoken');
        const token = authHeader.substring(7);
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.userId);
        
        if (user) {
          user.subscription.isActive = false;
          await user.save();
        }
      } catch (error) {
        // Ignore token errors
        console.log('Token verification failed for unsubscribe:', error.message);
      }
    }

    res.json({
      success: true,
      message: 'Successfully unsubscribed from newsletter'
    });

  } catch (error) {
    console.error('Unsubscribe error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to unsubscribe from newsletter'
    });
  }
});

// @route   GET /api/subscription/unsubscribe/:token
// @desc    Unsubscribe using token
// @access  Public
router.get('/unsubscribe/:token', async (req, res) => {
  try {
    const { token } = req.params;

    const subscription = await Subscription.findOne({
      where: { unsubscribeToken: token, isActive: true }
    });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: 'Invalid or expired unsubscribe link'
      });
    }

    await subscription.unsubscribe();

    res.json({
      success: true,
      message: 'Successfully unsubscribed from newsletter'
    });

  } catch (error) {
    console.error('Token unsubscribe error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to unsubscribe from newsletter'
    });
  }
});

// @route   GET /api/subscription/subscribers
// @desc    Get all subscribers (Admin only)
// @access  Private (Admin)
router.get('/subscribers', adminAuth, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 50,
      active = 'true',
      search = ''
    } = req.query;

    const where = {};
    if (active === 'true') where.isActive = true;
    if (active === 'false') where.isActive = false;
    if (search) where.email = { [require('sequelize').Op.like]: `%${search}%` };

    const offset = (parseInt(page) - 1) * parseInt(limit);

    const { rows: subscribers, count: total } = await Subscription.findAndCountAll({
      where,
      order: [['subscribedAt', 'DESC']],
      limit: parseInt(limit),
      offset
    });

    // Format results for frontend
    const formatted = subscribers.map(s => ({
      id: s.id,
      email: s.email,
      phoneNumber: s.phoneNumber,
      isActive: s.isActive,
      subscribedAt: s.subscribedAt,
      lastEmailSent: s.lastEmailSent,
      lastSmsSent: s.lastSmsSent,
      emailCount: s.emailCount,
      smsCount: s.smsCount,
      preferences: s.preferences
    }));

    res.json({
      success: true,
      data: {
        subscribers: formatted,
        totalPages: Math.ceil(total / parseInt(limit)),
        currentPage: parseInt(page),
        total
      }
    });

  } catch (error) {
    console.error('Get subscribers error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch subscribers' });
  }
});

// @route   GET /api/subscription/stats
// @desc    Get subscription statistics (Admin only)
// @access  Private (Admin)
router.get('/stats', adminAuth, async (req, res) => {
  try {
    const { Op } = require('sequelize');

    const totalSubscribers = await Subscription.count({ where: {} });
    const totalActive = await Subscription.count({ where: { isActive: true } });
    const totalUnsubscribed = await Subscription.count({ where: { isActive: false } });

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todaySubscriptions = await Subscription.count({ where: { isActive: true, subscribedAt: { [Op.gte]: today } } });

    const thisWeek = new Date();
    thisWeek.setDate(thisWeek.getDate() - 7);
    const weekSubscriptions = await Subscription.count({ where: { isActive: true, subscribedAt: { [Op.gte]: thisWeek } } });

    // Frequency stats (group by preferences->frequency)
    const rows = await Subscription.findAll({ where: { isActive: true } });
    const freqMap = {};
    rows.forEach(r => {
      const f = (r.preferences && r.preferences.frequency) || 'daily';
      freqMap[f] = (freqMap[f] || 0) + 1;
    });
    const frequencyStats = Object.keys(freqMap).map(k => ({ frequency: k, count: freqMap[k] }));

    res.json({ success: true, stats: {
      totalSubscribers,
      totalActive,
      totalUnsubscribed,
      todaySubscriptions,
      weekSubscriptions,
      frequencyStats
    }});

  } catch (error) {
    console.error('Get subscription stats error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch subscription statistics' });
  }
});

// @route   DELETE /api/subscription/:id
// @desc    Delete subscription (Admin only)
// @access  Private (Admin)
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const subscription = await Subscription.findByPk(req.params.id);

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: 'Subscription not found'
      });
    }

    await Subscription.destroy({ where: { id: req.params.id } });

    res.json({
      success: true,
      message: 'Subscription deleted successfully'
    });

  } catch (error) {
    console.error('Delete subscription error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete subscription'
    });
  }
});

// @route   PUT /api/subscription/:id
// @desc    Update subscription (Admin only)
// @access  Private (Admin)
router.put('/:id', [
  adminAuth,
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean'),
  body('frequency')
    .optional()
    .isIn(['daily', 'weekly', 'monthly'])
    .withMessage('Frequency must be daily, weekly, or monthly'),
  body('categories')
    .optional()
    .isArray()
    .withMessage('Categories must be an array')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { isActive, frequency, categories } = req.body;
    
    const updates = {};
    if (typeof isActive === 'boolean') {
      updates.isActive = isActive;
      if (!isActive) {
        updates.unsubscribedAt = new Date();
      }
    }
    if (frequency) {
      updates['preferences.frequency'] = frequency;
    }
    if (categories) {
      updates['preferences.categories'] = categories;
    }

    const subscription = await Subscription.findByPk(req.params.id);
    if (!subscription) {
      return res.status(404).json({ success: false, message: 'Subscription not found' });
    }
    Object.assign(subscription, updates);
    await subscription.save();

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: 'Subscription not found'
      });
    }

    res.json({
      success: true,
      message: 'Subscription updated successfully',
      subscription
    });

  } catch (error) {
    console.error('Update subscription error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update subscription'
    });
  }
});

module.exports = router;

