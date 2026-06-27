const express = require('express');
const Admin = require('../controllers/adminController');

const router = express.Router();

// VULNERABILITY: Broken Access Control. No requireLogin or requireAdmin middleware is used here.
router.get('/admin', Admin.dashboard);

module.exports = router;
