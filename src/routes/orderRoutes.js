const express = require('express');
const Order = require('../controllers/orderController');
const { requireLogin } = require('../middleware/auth');

const router = express.Router();

router.get('/orders/:userId', requireLogin, Order.history);

module.exports = router;
