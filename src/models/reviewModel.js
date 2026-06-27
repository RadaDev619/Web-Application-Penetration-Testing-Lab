const { all, run } = require('../config/database');

async function findByProductId(productId) {
  return all(
    `SELECT reviews.*, users.username
     FROM reviews
     JOIN users ON users.id = reviews.user_id
     WHERE product_id = ?
     ORDER BY reviews.id DESC`,
    [productId]
  );
}

async function create(productId, userId, comment) {
  // VULNERABILITY: stored XSS. Raw HTML/JS comments are accepted and later rendered unescaped.
  return run('INSERT INTO reviews (product_id, user_id, comment) VALUES (?, ?, ?)', [productId, userId, comment]);
}

module.exports = {
  findByProductId,
  create
};
