const { pool } = require('../config/database');
const bcrypt = require('bcrypt');

class User {
  static async create({ username, email, password }) {
    const passwordHash = await bcrypt.hash(password, 10);
    
    const result = await pool.query(
      'INSERT INTO users (username, email, password_hash) VALUES ($1, $2, $3) RETURNING id, username, email, party_id, created_at',
      [username, email, passwordHash]
    );
    
    return result.rows[0];
  }

  static async findByUsername(username) {
    const result = await pool.query(
      'SELECT * FROM users WHERE username = $1',
      [username]
    );
    return result.rows[0];
  }

  static async findByEmail(email) {
    const result = await pool.query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );
    return result.rows[0];
  }

  static async findById(id) {
    const result = await pool.query(
      'SELECT id, username, email, party_id, created_at FROM users WHERE id = $1',
      [id]
    );
    return result.rows[0];
  }

  static async updatePartyId(userId, partyId) {
    const result = await pool.query(
      'UPDATE users SET party_id = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING id, username, email, party_id',
      [partyId, userId]
    );
    return result.rows[0];
  }

  static async verifyPassword(plainPassword, hashedPassword) {
    return bcrypt.compare(plainPassword, hashedPassword);
  }

  static async getAll() {
    const result = await pool.query(
      'SELECT id, username, email, party_id, created_at FROM users ORDER BY created_at DESC'
    );
    return result.rows;
  }

  static async findByPartyId(partyId) {
    const result = await pool.query(
      'SELECT id, username, email, party_id, created_at FROM users WHERE party_id = $1',
      [partyId]
    );
    return result.rows[0];
  }
}

module.exports = User;
