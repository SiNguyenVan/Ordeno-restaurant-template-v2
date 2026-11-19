const db = require('../config/db');

class AccountRepository {
  findByUsernameOrEmail(identifier) {
    const stmt = db.prepare(`
      SELECT * FROM accounts
      WHERE (username = ? OR email = ?) AND is_active = 1
    `);
    const row = stmt.get(identifier, identifier);
    if (!row) return null;
    return {
      ...row,
      is_active: Boolean(row.is_active),
    };
  }

  findById(id) {
    const stmt = db.prepare(`
      SELECT id, username, email, full_name, phone, avatar_url, role, is_active, last_login, created_at
      FROM accounts
      WHERE id = ?
    `);
    const row = stmt.get(id);
    if (!row) return null;
    return {
      ...row,
      is_active: Boolean(row.is_active),
    };
  }

  updateLastLogin(id) {
    const stmt = db.prepare(`
      UPDATE accounts
      SET last_login = CURRENT_TIMESTAMP
      WHERE id = ?
    `);
    return stmt.run(id);
  }
}

const accountRepository = new AccountRepository();
accountRepository.AccountRepository = accountRepository;

module.exports = accountRepository;
module.exports.AccountRepository = accountRepository;
