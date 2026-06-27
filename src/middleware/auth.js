function requireLogin(req, res, next) {
  if (!req.session.user) {
    return res.redirect('/login');
  }
  next();
}

function exposeUser(req, res, next) {
  res.locals.currentUser = req.session.user || null;
  next();
}

function frontendOnlyAdminHint(req, res, next) {
  // VULNERABILITY: Broken Access Control. Admin visibility is treated as a UI concern only.
  // The /admin route itself does not enforce an admin role server-side.
  res.locals.showAdminLink = Boolean(req.session.user && req.session.user.role === 'admin');
  next();
}

module.exports = {
  requireLogin,
  exposeUser,
  frontendOnlyAdminHint
};
