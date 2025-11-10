const Subscription = require('../models/Subscription');
const { Op } = require('sequelize');

// Get stats for admin
exports.getStats = async (req, res) => {
  try {
    const totalSubscribers = await Subscription.count();
    const totalActive = await Subscription.count({ where: { isActive: true } });

    // Count how many emails sent today
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const emailsSentToday = await Subscription.count({
      where: { lastEmailSent: { [Op.gte]: startOfDay } },
    });

    res.json({ totalSubscribers, totalActive, emailsSentToday });
  } catch (err) {
    console.error('Failed to get stats:', err.message);
    res.status(500).json({ message: 'Error fetching stats' });
  }
};

// Get all subscribers
exports.getAll = async (req, res) => {
  try {
    const subs = await Subscription.findAll({
      order: [['createdAt', 'DESC']],
    });
    res.json(subs);
  } catch (err) {
    console.error('Failed to fetch subscribers:', err.message);
    res.status(500).json({ message: 'Error fetching subscribers' });
  }
};

// Remove subscriber by email
exports.remove = async (req, res) => {
  try {
    const { email } = req.params;
    const removed = await Subscription.destroy({ where: { email } });
    if (removed) res.json({ success: true });
    else res.status(404).json({ success: false, message: 'Not found' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting subscriber' });
  }
};
