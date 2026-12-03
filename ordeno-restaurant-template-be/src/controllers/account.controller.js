const accountService = require('../services/account.service');

class AccountController {
  async login(req, res) {
    try {
      const { username, email, identifier, password } = req.body;
      const targetIdentifier = identifier || email || username;

      const result = await accountService.login(targetIdentifier, password);
      res.json({
        success: true,
        message: 'Logowanie zakończone pomyślnie.',
        data: result,
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Błąd serwera podczas logowania.',
      });
    }
  }

  async getProfile(req, res) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Użytkownik niezalogowany lub nieprawidłowa sesja.',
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
        message: error.message || 'Nie udało się pobrać profilu konta.',
      });
    }
  }
}

module.exports = new AccountController();
