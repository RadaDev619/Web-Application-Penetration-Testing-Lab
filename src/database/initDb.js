const fs = require('fs');
const path = require('path');

const shouldReset = process.argv.includes('--reset');
const dbPath = path.join(__dirname, '..', '..', 'data', 'vulnshop.sqlite');

async function initializeDatabase() {
  if (shouldReset && fs.existsSync(dbPath)) {
    fs.unlinkSync(dbPath);
  }

  const database = require('../config/database');

  await database.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      email TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user',
      bio TEXT,
      profile_image TEXT
    )
  `);

  await database.run(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      price REAL NOT NULL,
      image TEXT
    )
  `);

  await database.run(`
    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      comment TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(product_id) REFERENCES products(id),
      FOREIGN KEY(user_id) REFERENCES users(id)
    )
  `);

  await database.run(`
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      total REAL NOT NULL,
      ordered_at TEXT DEFAULT CURRENT_TIMESTAMP,
      status TEXT DEFAULT 'processing',
      FOREIGN KEY(user_id) REFERENCES users(id),
      FOREIGN KEY(product_id) REFERENCES products(id)
    )
  `);

  const existing = await database.get('SELECT COUNT(*) AS count FROM users');
  if (existing.count > 0) return;

  await seed(database);
}

async function seed(database) {
  const users = [
    ['admin', 'admin123', 'admin@vulnshop.local', 'admin', 'Site administrator account with plaintext password.', '/css/default-admin.svg'],
    ['alice', 'password123', 'alice@vulnshop.local', 'user', 'Security student testing the shop.', '/css/default-user.svg'],
    ['bob', 'qwerty', 'bob@vulnshop.local', 'user', 'Bug bounty hobbyist.', '/css/default-user.svg'],
    ['charlie', 'letmein', 'charlie@vulnshop.local', 'user', 'Uses weak passwords for demonstration.', '/css/default-user.svg']
  ];

  for (const user of users) {
    // VULNERABILITY: plaintext passwords are stored intentionally for Sensitive Data Exposure practice.
    await database.run(
      'INSERT INTO users (username, password, email, role, bio, profile_image) VALUES (?, ?, ?, ?, ?, ?)',
      user
    );
  }

  const products = [
    ['Burp Suite Mug', 'A ceramic mug for proxy-fueled study sessions.', 14.99, '/css/product-mug.svg'],
    ['SQLMap Sticker Pack', 'Laptop stickers inspired by classic injection testing.', 6.5, '/css/product-stickers.svg'],
    ['Payload Notebook', 'Grid paper notebook for writing payload ideas.', 11.25, '/css/product-notebook.svg'],
    ['CTF Hoodie', 'Comfortable hoodie for late-night lab work.', 39.99, '/css/product-hoodie.svg']
  ];

  for (const product of products) {
    await database.run(
      'INSERT INTO products (name, description, price, image) VALUES (?, ?, ?, ?)',
      product
    );
  }

  const reviews = [
    [1, 2, 'Perfect for long recon sessions.'],
    [1, 3, '<script>console.log("Stored XSS demo from seeded review")</script>Nice mug.'],
    [2, 2, 'The stickers look great on my lab laptop.'],
    [3, 4, 'Plenty of room for payload notes.']
  ];

  for (const review of reviews) {
    await database.run(
      'INSERT INTO reviews (product_id, user_id, comment) VALUES (?, ?, ?)',
      review
    );
  }

  const orders = [
    [2, 1, 1, 14.99, 'shipped'],
    [2, 2, 2, 13.0, 'processing'],
    [3, 4, 1, 39.99, 'delivered'],
    [4, 3, 3, 33.75, 'cancelled'],
    [1, 1, 10, 149.9, 'internal test order']
  ];

  for (const order of orders) {
    await database.run(
      'INSERT INTO orders (user_id, product_id, quantity, total, status) VALUES (?, ?, ?, ?, ?)',
      order
    );
  }
}

if (require.main === module) {
  initializeDatabase()
    .then(() => {
      console.log(`Database ready at ${dbPath}`);
      process.exit(0);
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}

module.exports = initializeDatabase;
