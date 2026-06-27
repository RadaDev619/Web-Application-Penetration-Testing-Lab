const { all } = require('../config/database');

async function findByUserId(userId) {
  return all(
    `SELECT orders.*, products.name AS product_name
     FROM orders
     JOIN products ON products.id = orders.product_id
     WHERE orders.user_id = ?
     ORDER BY orders.ordered_at DESC`,
    [userId]
  );
}

module.exports = {
  findByUserId
};
