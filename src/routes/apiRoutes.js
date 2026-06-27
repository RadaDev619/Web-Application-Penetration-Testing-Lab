const express = require('express');
const Api = require('../controllers/apiController');

const router = express.Router();

router.get('/products', Api.products);
router.get('/search', Api.search);
router.get('/users/:id', Api.user);
router.get('/orders/:userId', Api.orders);

module.exports = router;
