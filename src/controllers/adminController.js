const User = require('../models/userModel');
const Product = require('../models/productModel');
const { logPath } = require('../middleware/debugLogger');

async function dashboard(req, res, next) {
  try {
    // VULNERABILITY: Broken Access Control. No server-side admin authorization check is performed.
    const [users, products] = await Promise.all([
      User.findAll(),
      Product.findAll()
    ]);

    res.render('admin/dashboard', {
      title: 'Admin Dashboard',
      users,
      products,
      logPath
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  dashboard
};
