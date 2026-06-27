const express = require('express');
const Product = require('../controllers/productController');

const router = express.Router();

router.get('/products', Product.list);
router.get('/products/:id', Product.detail);
router.post('/products/:id/reviews', Product.createReview);

module.exports = router;
