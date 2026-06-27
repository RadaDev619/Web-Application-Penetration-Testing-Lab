const express = require('express');
const session = require('express-session');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
const path = require('path');

const { exposeUser, frontendOnlyAdminHint } = require('./middleware/auth');
const { debugLogger } = require('./middleware/debugLogger');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const adminRoutes = require('./routes/adminRoutes');
const apiRoutes = require('./routes/apiRoutes');

const app = express();
let sessionCounter = 1000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '..', 'views'));

app.use(morgan('dev'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());

app.use(session({
  // VULNERABILITY: Broken Authentication. Weak secret and predictable session IDs.
  secret: 'vulnshop-secret',
  resave: true,
  saveUninitialized: true,
  genid: () => `vulnshop-session-${sessionCounter++}`,
  cookie: {
    httpOnly: false,
    sameSite: false,
    secure: false
  }
}));

app.use(debugLogger);
app.use(exposeUser);
app.use(frontendOnlyAdminHint);

// VULNERABILITY: public/uploads and public/logs are exposed directly.
// Uploaded HTML/JS files can execute in the browser when visited from /uploads/<file>.
app.use(express.static(path.join(__dirname, '..', 'public')));

app.get('/', (req, res) => {
  res.render('index', { title: 'VulnShop' });
});

app.use(authRoutes);
app.use(userRoutes);
app.use(productRoutes);
app.use(orderRoutes);
app.use(adminRoutes);
app.use('/api', apiRoutes);

app.get('/debug/logs', (req, res) => {
  // VULNERABILITY: Sensitive Data Exposure. Debug logs are exposed without authentication.
  res.sendFile(path.join(__dirname, '..', 'public', 'logs', 'debug.log'));
});

app.use((req, res) => {
  res.status(404).render('error', { title: 'Not Found', message: 'Page not found' });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).render('error', {
    title: 'Server Error',
    message: err.message
  });
});

module.exports = app;
