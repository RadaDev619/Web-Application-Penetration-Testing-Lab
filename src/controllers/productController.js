const Product = require('../models/productModel');
const Review = require('../models/reviewModel');

async function list(req, res, next) {
  try {
    const query = req.query.q || '';
    const products = query ? await Product.searchUnsafe(query) : await Product.findAll();
    res.render('products/index', {
      title: 'Products',
      products,
      query
    });
  } catch (err) {
    next(err);
  }
}

async function detail(req, res, next) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).render('error', { title: 'Not Found', message: 'Product not found' });

    const reviews = await Review.findByProductId(req.params.id);
    res.render('products/detail', {
      title: product.name,
      product,
      reviews
    });
  } catch (err) {
    next(err);
  }
}

async function createReview(req, res, next) {
  try {
    const userId = req.session.user ? req.session.user.id : 1;
    await Review.create(req.params.id, userId, req.body.comment || '');
    res.redirect(`/products/${req.params.id}`);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  list,
  detail,
  createReview
};
