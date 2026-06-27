const { all, get, run } = require('../config/database');

async function createUser({ username, password, email }) {
  // VULNERABILITY: plaintext password storage for Sensitive Data Exposure practice.
  return run(
    'INSERT INTO users (username, password, email, role, bio, profile_image) VALUES (?, ?, ?, ?, ?, ?)',
    [username, password, email, 'user', '', '/uploads/default-user.png']
  );
}

async function findById(id) {
  return get('SELECT * FROM users WHERE id = ?', [id]);
}

async function findAll() {
  return all('SELECT id, username, password, email, role, bio, profile_image FROM users ORDER BY id');
}

async function findByCredentialsUnsafe(username, password) {
  // VULNERABILITY: SQL Injection. User-controlled username/password are interpolated into SQL.
  const sql = `SELECT * FROM users WHERE username = '${username}' AND password = '${password}' LIMIT 1`;
  return get(sql);
}

async function updateProfile(id, { email, bio }) {
  return run('UPDATE users SET email = ?, bio = ? WHERE id = ?', [email, bio, id]);
}

async function updateProfileImage(id, imagePath) {
  return run('UPDATE users SET profile_image = ? WHERE id = ?', [imagePath, id]);
}

async function updatePassword(id, password) {
  // VULNERABILITY: plaintext password update; no hash is used.
  return run('UPDATE users SET password = ? WHERE id = ?', [password, id]);
}

async function resetPasswordByUsername(username, newPassword) {
  // VULNERABILITY: password reset has no token, identity proof, or rate limiting.
  return run('UPDATE users SET password = ? WHERE username = ?', [newPassword, username]);
}

module.exports = {
  createUser,
  findById,
  findAll,
  findByCredentialsUnsafe,
  updateProfile,
  updateProfileImage,
  updatePassword,
  resetPasswordByUsername
};
