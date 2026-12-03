const accountRepository = require('../repositories/account.repository');
const { verifyPassword, generateToken, hashPassword } = require('../utils/auth.util');

class AccountService {
  hashPassword(password) {
    return hashPassword(password);
  }

  async login(identifier, password) {
    if (!identifier || !password) {
      const err = new Error('Nazwa użytkownika/e-mail i hasło są wymagane.');
      err.statusCode = 400;
      throw err;
    }

    const account = accountRepository.findByUsernameOrEmail(identifier.trim().toLowerCase());
    if (!account) {
      const err = new Error('Nieprawidłowa nazwa użytkownika/e-mail lub hasło.');
      err.statusCode = 401;
      throw err;
    }

    const isMatch = verifyPassword(password, account.password_hash);
    if (!isMatch) {
      const err = new Error('Nieprawidłowa nazwa użytkownika/e-mail lub hasło.');
      err.statusCode = 401;
      throw err;
    }

    accountRepository.updateLastLogin(account.id);

    // Tạo JWT token chuẩn ký HMAC-SHA256
    const token = generateToken({
      id: account.id,
      username: account.username,
      email: account.email,
      role: account.role,
    });

    const { password_hash, ...safeAccount } = account;
    return {
      user: safeAccount,
      token,
    };
  }

  async getProfile(id) {
    const account = accountRepository.findById(id);
    if (!account) {
      const err = new Error('Nie znaleziono konta.');
      err.statusCode = 404;
      throw err;
    }
    return account;
  }
}

module.exports = new AccountService();
