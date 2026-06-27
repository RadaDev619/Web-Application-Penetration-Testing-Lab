const express = require('express');
const Auth = require('../controllers/authController');

const router = express.Router();

router.get('/login', Auth.showLogin);
router.post('/login', Auth.login);
router.get('/register', Auth.showRegister);
router.post('/register', Auth.register);
router.post('/logout', Auth.logout);
router.get('/password-reset', Auth.showPasswordReset);
router.post('/password-reset', Auth.resetPassword);

module.exports = router;
