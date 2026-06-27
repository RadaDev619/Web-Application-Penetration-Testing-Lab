const Order = require('../models/orderModel');
const User = require('../models/userModel');

async function history(req, res, next) {
  try {
    const userId = req.params.userId;
    // VULNERABILITY: IDOR. Any logged-in user can change /orders/:userId to view another user's orders.
    const [orders, owner] = await Promise.all([
      Order.findByUserId(userId),
      User.findById(userId)
    ]);
    res.render('orders/history', {
      title: 'Order History',
      orders,
      owner,
      requestedUserId: userId
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  history
};
