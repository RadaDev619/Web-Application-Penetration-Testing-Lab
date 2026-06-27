const express = require('express');
const multer = require('multer');
const path = require('path');
const User = require('../controllers/userController');
const { requireLogin } = require('../middleware/auth');

const router = express.Router();

const storage = multer.diskStorage({
  destination: path.join(__dirname, '..', '..', 'public', 'uploads'),
  filename(req, file, cb) {
    // VULNERABILITY: keeps the original uploaded filename, allowing dangerous extensions and name collisions.
    cb(null, file.originalname);
  }
});

const upload = multer({ storage });

router.get('/profile', requireLogin, User.profile);
router.post('/profile', requireLogin, User.updateProfile);
router.post('/profile/upload', requireLogin, upload.single('profileImage'), User.uploadProfileImage);
router.post('/profile/password', requireLogin, User.changePassword);

module.exports = router;
