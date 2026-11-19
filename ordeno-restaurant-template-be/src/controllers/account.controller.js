const accountService = require('../services/account.service');

class AccountController {
  async login(req, res) {
    try {
      const { username, email, identifier, password } = req.body;
      const targetIdentifier = identifier || email || username;

      const result = await accountService.login(targetIdentifier, password);
      res.json({
        success: true,
        message: 'Login successful.',
        data: result,
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Server error while logging in.',
      });
    }
  }

  async getProfile(req, res) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Not logged in or invalid session.',
        });
      }
      const profile = await accountService.getProfile(userId);
      res.json({
        success: true,
        data: profile,
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Failed to retrieve account profile.',
      });
    }
  }
}

module.exports = new AccountController();
