const fs = require('fs');
const path = require('path');

const logPath = path.join(__dirname, '..', '..', 'public', 'logs', 'debug.log');

function debugLogger(req, res, next) {
  const entry = {
    at: new Date().toISOString(),
    method: req.method,
    url: req.originalUrl,
    ip: req.ip,
    cookies: req.cookies,
    body: req.body,
    session: req.session
  };

  // VULNERABILITY: Sensitive Data Exposure. Request bodies, cookies, and sessions are logged
  // into public/logs/debug.log, which is served by Express static middleware.
  fs.appendFile(logPath, `${JSON.stringify(entry)}\n`, () => {});
  next();
}

module.exports = {
  debugLogger,
  logPath
};
