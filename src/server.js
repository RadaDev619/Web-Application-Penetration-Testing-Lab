const initializeDatabase = require('./database/initDb');
const app = require('./app');

const port = process.env.PORT || 3000;

initializeDatabase()
  .then(() => {
    app.listen(port, () => {
      console.log(`VulnShop running at http://localhost:${port}`);
      console.log('Use only in an isolated local lab. This app is intentionally vulnerable.');
    });
  })
  .catch((err) => {
    console.error('Failed to initialize database', err);
    process.exit(1);
  });
