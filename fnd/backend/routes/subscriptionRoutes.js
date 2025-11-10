const express = require('express');
const router = express.Router();
const subscriptionController = require('../controllers/subscriptionController');

router.get('/stats', subscriptionController.getStats);
router.get('/', subscriptionController.getAll);
router.delete('/:email', subscriptionController.remove);

module.exports = router;
