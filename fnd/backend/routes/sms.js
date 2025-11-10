const express = require('express');
const { body, validationResult } = require('express-validator');
const smsService = require('../services/smsService');
const Subscription = require('../models/Subscription');
const { auth, adminAuth } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/sms/send
// @desc    Send SMS to a specific phone number
// @access  Private (Admin)
router.post('/send', [
  adminAuth,
  body('to')
    .matches(/^[\+]?[1-9][\d]{0,15}$/)
    .withMessage('Please enter a valid phone number'),
  body('message')
    .notEmpty()
    .withMessage('Message is required')
    .isLength({ max: 1600 })
    .withMessage('Message too long (max 1600 characters)')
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

    const { to, message } = req.body;

    const result = await smsService.sendSMS(to, message);

    if (result.success) {
      res.json({
        success: true,
        message: 'SMS sent successfully',
        messageId: result.messageId,
        status: result.status
      });
    } else {
      res.status(400).json({
        success: false,
        message: 'Failed to send SMS',
        error: result.error
      });
    }
  } catch (error) {
    console.error('Send SMS error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send SMS'
    });
  }
});

// @route   POST /api/sms/send-daily-news
// @desc    Send daily news SMS to all subscribers
// @access  Private (Admin)
router.post('/send-daily-news', adminAuth, async (req, res) => {
  try {
    // Get all active subscribers with phone numbers
    const subscribers = await Subscription.findAll({
      where: {
        isActive: true,
        phoneNumber: { [require('sequelize').Op.ne]: null }
      }
    });

    if (subscribers.length === 0) {
      return res.json({
        success: true,
        message: 'No active subscribers with phone numbers found',
        sentCount: 0
      });
    }

    // Fetch latest news (you can integrate with your news service here)
    const newsItems = [
      {
        title: "Sample News Item 1",
        prediction: "Real",
        confidence: 85
      },
      {
        title: "Sample News Item 2", 
        prediction: "Fake",
        confidence: 92
      }
    ];

    // Send SMS to all subscribers
    const results = [];
    for (const subscriber of subscribers) {
      try {
        const result = await smsService.sendDailyNewsSMS(subscriber.phoneNumber, newsItems);
        results.push({ subscriber: subscriber.email, success: result.success });
        
        // Update SMS count and timestamp if successful
        if (result.success) {
          await subscriber.updateLastSmsSent();
        }
      } catch (error) {
        console.error(`Failed to send SMS to ${subscriber.email}:`, error);
        results.push({ subscriber: subscriber.email, success: false, error: error.message });
      }
    }

    const successCount = results.filter(r => r.success).length;
    const failedCount = results.length - successCount;

    res.json({
      success: true,
      message: `Daily news SMS sent to ${successCount} subscribers`,
      sentCount: successCount,
      failedCount: failedCount,
      results: results
    });
  } catch (error) {
    console.error('Send daily news SMS error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send daily news SMS'
    });
  }
});

// @route   POST /api/sms/send-welcome
// @desc    Send welcome SMS to a new subscriber
// @access  Private (Admin)
router.post('/send-welcome', [
  adminAuth,
  body('phoneNumber')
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

    const { phoneNumber } = req.body;

    const result = await smsService.sendWelcomeSMS(phoneNumber);

    if (result.success) {
      res.json({
        success: true,
        message: 'Welcome SMS sent successfully',
        messageId: result.messageId
      });
    } else {
      res.status(400).json({
        success: false,
        message: 'Failed to send welcome SMS',
        error: result.error
      });
    }
  } catch (error) {
    console.error('Send welcome SMS error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send welcome SMS'
    });
  }
});

// @route   POST /api/sms/send-breaking-news
// @desc    Send breaking news alert to all subscribers
// @access  Private (Admin)
router.post('/send-breaking-news', [
  adminAuth,
  body('newsItem')
    .isObject()
    .withMessage('News item is required'),
  body('newsItem.title')
    .notEmpty()
    .withMessage('News title is required'),
  body('newsItem.prediction')
    .isIn(['Real', 'Fake'])
    .withMessage('Prediction must be Real or Fake'),
  body('newsItem.confidence')
    .isFloat({ min: 0, max: 100 })
    .withMessage('Confidence must be between 0 and 100')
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

    const { newsItem } = req.body;

    // Get all active subscribers with phone numbers
    const subscribers = await Subscription.findAll({
      where: {
        isActive: true,
        phoneNumber: { [require('sequelize').Op.ne]: null }
      }
    });

    if (subscribers.length === 0) {
      return res.json({
        success: true,
        message: 'No active subscribers with phone numbers found',
        sentCount: 0
      });
    }

    // Send breaking news alert to all subscribers
    const results = [];
    for (const subscriber of subscribers) {
      try {
        const result = await smsService.sendBreakingNewsAlert(subscriber.phoneNumber, newsItem);
        results.push({ subscriber: subscriber.email, success: result.success });
        
        // Update SMS count and timestamp if successful
        if (result.success) {
          await subscriber.updateLastSmsSent();
        }
      } catch (error) {
        console.error(`Failed to send breaking news alert to ${subscriber.email}:`, error);
        results.push({ subscriber: subscriber.email, success: false, error: error.message });
      }
    }

    const successCount = results.filter(r => r.success).length;
    const failedCount = results.length - successCount;

    res.json({
      success: true,
      message: `Breaking news alert sent to ${successCount} subscribers`,
      sentCount: successCount,
      failedCount: failedCount,
      results: results
    });
  } catch (error) {
    console.error('Send breaking news alert error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send breaking news alert'
    });
  }
});

// @route   GET /api/sms/stats
// @desc    Get SMS statistics
// @access  Private (Admin)
router.get('/stats', adminAuth, async (req, res) => {
  try {
    const { Op } = require('sequelize');

    // Get total subscribers with phone numbers
    const totalWithPhone = await Subscription.count({
      where: {
        phoneNumber: { [Op.ne]: null }
      }
    });

    // Get active subscribers with phone numbers
    const activeWithPhone = await Subscription.count({
      where: {
        isActive: true,
        phoneNumber: { [Op.ne]: null }
      }
    });

    // Get SMS counts (sum of all smsCount fields)
    const smsStats = await Subscription.findAll({
      attributes: [
        [require('sequelize').fn('SUM', require('sequelize').col('smsCount')), 'totalSmsSent']
      ],
      where: {
        isActive: true
      }
    });

    const totalSmsSent = smsStats[0]?.dataValues?.totalSmsSent || 0;

    // Get recent SMS activity (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentSmsActivity = await Subscription.count({
      where: {
        isActive: true,
        lastSmsSent: { [Op.gte]: sevenDaysAgo }
      }
    });

    res.json({
      success: true,
      stats: {
        totalSubscribersWithPhone: totalWithPhone,
        activeSubscribersWithPhone: activeWithPhone,
        totalSmsSent: parseInt(totalSmsSent),
        recentSmsActivity: recentSmsActivity
      }
    });
  } catch (error) {
    console.error('Get SMS stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch SMS statistics'
    });
  }
});

module.exports = router;



