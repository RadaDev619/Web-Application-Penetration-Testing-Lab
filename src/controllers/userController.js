const path = require('path');
const User = require('../models/userModel');

async function profile(req, res, next) {
  try {
    const user = await User.findById(req.session.user.id);
    res.render('users/profile', { title: 'Profile', user, message: null });
  } catch (err) {
    next(err);
  }
}

async function updateProfile(req, res, next) {
  try {
    await User.updateProfile(req.session.user.id, req.body);
    const user = await User.findById(req.session.user.id);
    res.render('users/profile', { title: 'Profile', user, message: 'Profile updated' });
  } catch (err) {
    next(err);
  }
}

async function uploadProfileImage(req, res, next) {
  try {
    if (!req.file) return res.redirect('/profile');

    // VULNERABILITY: File Upload. No extension, MIME type, size, or content validation is performed.
    // Files are saved under public/uploads and served directly by Express static middleware.
    const imagePath = `/uploads/${path.basename(req.file.filename)}`;
    await User.updateProfileImage(req.session.user.id, imagePath);
    res.redirect('/profile');
  } catch (err) {
    next(err);
  }
}

async function changePassword(req, res, next) {
  try {
    const targetUserId = req.body.userId || req.session.user.id;
    // VULNERABILITY: CSRF and weak authorization. This POST endpoint has no CSRF token
    // and trusts userId from the body, so forged forms can change passwords.
    await User.updatePassword(targetUserId, req.body.newPassword);
    const user = await User.findById(req.session.user.id);
    res.render('users/profile', { title: 'Profile', user, message: 'Password changed' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  profile,
  updateProfile,
  uploadProfileImage,
  changePassword
};
