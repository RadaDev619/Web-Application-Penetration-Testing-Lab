const { all, get } = require('../config/database');

async function findAll() {
  return all('SELECT * FROM products ORDER BY id');
}

async function findById(id) {
  return get('SELECT * FROM products WHERE id = ?', [id]);
}

async function searchUnsafe(query) {
  // VULNERABILITY: SQL Injection. The q parameter is concatenated into the SQL statement.
  const sql = `SELECT * FROM products WHERE name LIKE '%${query}%' OR description LIKE '%${query}%' ORDER BY id`;
  return all(sql);
}

module.exports = {
  findAll,
  findById,
  searchUnsafe
};
