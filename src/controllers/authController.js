const User = require('../models/userModel');

function showLogin(req, res) {
  res.render('auth/login', { title: 'Login', error: null });
}

async function login(req, res, next) {
  try {
    const { username, password } = req.body;
    const user = await User.findByCredentialsUnsafe(username, password);

    if (!user) {
      return res.status(401).render('auth/login', {
        title: 'Login',
        error: 'Invalid username or password'
      });
    }

    // VULNERABILITY: Broken Authentication. Session data is minimal, predictable IDs are configured in app.js,
    // cookie httpOnly is disabled, and there is no login rate limiting.
    req.session.user = {
      id: user.id,
      username: user.username,
      role: user.role
    };

    res.redirect('/profile');
  } catch (err) {
    next(err);
  }
}

function showRegister(req, res) {
  res.render('auth/register', { title: 'Register', error: null });
}

async function register(req, res, next) {
  try {
    await User.createUser(req.body);
    res.redirect('/login');
  } catch (err) {
    res.status(400).render('auth/register', {
      title: 'Register',
      error: err.message
    });
  }
}

function logout(req, res) {
  req.session.destroy(() => {
    res.redirect('/');
  });
}

function showPasswordReset(req, res) {
  res.render('auth/reset', { title: 'Password Reset', message: null });
}

async function resetPassword(req, res, next) {
  try {
    const { username, newPassword } = req.body;
    await User.resetPasswordByUsername(username, newPassword);
    res.render('auth/reset', {
      title: 'Password Reset',
      message: `Password for ${username} was changed without verification.`
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  showLogin,
  login,
  showRegister,
  register,
  logout,
  showPasswordReset,
  resetPassword
};
