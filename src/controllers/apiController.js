const User = require('../models/userModel');
const Product = require('../models/productModel');
const Order = require('../models/orderModel');

async function products(req, res, next) {
  try {
    res.json(await Product.findAll());
  } catch (err) {
    next(err);
  }
}

async function search(req, res, next) {
  try {
    const q = req.query.q || '';
    const results = q ? await Product.searchUnsafe(q) : await Product.findAll();
    // VULNERABILITY: Reflected XSS helper. q is reflected in JSON for API testing clients.
    res.json({ q, results });
  } catch (err) {
    next(err);
  }
}

async function user(req, res, next) {
  try {
    // VULNERABILITY: Sensitive Data Exposure. This API returns plaintext passwords.
    const row = await User.findById(req.params.id);
    if (!row) return res.status(404).json({ error: 'Not found' });
    res.json(row);
  } catch (err) {
    next(err);
  }
}

async function orders(req, res, next) {
  try {
    // VULNERABILITY: IDOR. No ownership check is performed for the requested user ID.
    res.json(await Order.findByUserId(req.params.userId));
  } catch (err) {
    next(err);
  }
}

module.exports = {
  products,
  search,
  user,
  orders
};
