const settingService = require('../services/setting.service');
const {
  createSingleSettingSchema,
  updateSingleSettingSchema,
  updateSettingsSchema,
} = require('../validations/setting.validation');

class SettingController {
  /**
   * GET /api/settings/general - Lấy các cấu hình thuộc group 'general' cho Client
   */
  async getGeneralSettings(req, res) {
    try {
      const data = await settingService.getGeneralSettings();
      res.json({
        success: true,
        data,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message || 'Błąd podczas pobierania ustawień ogólnych',
      });
    }
  }

  /**
   * GET /api/settings - Lấy thông tin cấu hình công khai (hỗ trợ ?group=general)
   */
  async getPublicSettings(req, res) {
    try {
      const { group } = req.query;
      const data = group
        ? await settingService.getByGroup(group)
        : await settingService.getPublicSettings();
      res.json({
        success: true,
        data,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message || 'Błąd podczas pobierania ustawień publicznych',
      });
    }
  }

  /**
   * GET /api/admin/settings - Lấy toàn bộ cấu hình cho Admin dưới dạng Object
   */
  async getAdminSettings(req, res) {
    try {
      const data = await settingService.getAdminSettings();
      res.json({
        success: true,
        data,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message || 'Błąd podczas pobierania ustawień administratora',
      });
    }
  }

  /**
   * GET /api/admin/settings/rows - Lấy danh sách toàn bộ các dòng setting (id, key, value, group, desc)
   */
  async getAllSettingRows(req, res) {
    try {
      const rows = await settingService.getAllRows();
      res.json({
        success: true,
        data: rows,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message || 'Błąd podczas pobierania listy ustawień',
      });
    }
  }

  /**
   * POST /api/admin/settings - Thêm 1 setting mới
   */
  async createSetting(req, res) {
    try {
      const validation = createSingleSettingSchema.safeParse(req.body);
      if (!validation.success) {
        const issues = validation.error.issues || validation.error.errors || [];
        const errorMessages = issues.map((e) => `${e.path.join('.')}: ${e.message}`).join(', ');
        return res.status(400).json({
          success: false,
          message: errorMessages || 'Nieprawidłowe dane ustawienia',
          errors: issues,
        });
      }

      const created = await settingService.createSetting(validation.data);
      res.status(201).json({
        success: true,
        message: 'Ustawienie zostało utworzone pomyślnie',
        data: created,
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Błąd podczas tworzenia ustawienia',
      });
    }
  }

  /**
   * PUT /api/admin/settings/:id - Cập nhật 1 setting cụ thể theo ID
   */
  async updateSingleSetting(req, res) {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        return res.status(400).json({
          success: false,
          message: 'Nieprawidłowe ID ustawienia',
        });
      }

      const validation = updateSingleSettingSchema.safeParse(req.body);
      if (!validation.success) {
        const issues = validation.error.issues || validation.error.errors || [];
        const errorMessages = issues.map((e) => `${e.path.join('.')}: ${e.message}`).join(', ');
        return res.status(400).json({
          success: false,
          message: errorMessages || 'Nieprawidłowe dane ustawienia',
          errors: issues,
        });
      }

      const updated = await settingService.updateSingleSetting(id, validation.data);
      res.json({
        success: true,
        message: 'Ustawienie zostało zaktualizowane pomyślnie',
        data: updated,
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Błąd podczas aktualizacji ustawienia',
      });
    }
  }

  /**
   * DELETE /api/admin/settings/:id - Xóa 1 setting theo ID
   */
  async deleteSetting(req, res) {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        return res.status(400).json({
          success: false,
          message: 'Nieprawidłowe ID ustawienia',
        });
      }

      await settingService.deleteSetting(id);
      res.json({
        success: true,
        message: 'Ustawienie zostało usunięte pomyślnie',
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Błąd podczas usuwania ustawienia',
      });
    }
  }

  /**
   * PUT /api/admin/settings - Cập nhật nhiều cài đặt từ Form (Admin)
   */
  async updateSettings(req, res) {
    try {
      const validation = updateSettingsSchema.safeParse(req.body);
      if (!validation.success) {
        const issues = validation.error.issues || validation.error.errors || [];
        const errorMessages = issues.map((e) => `${e.path.join('.')}: ${e.message}`).join(', ');
        return res.status(400).json({
          success: false,
          message: errorMessages || 'Nieprawidłowe dane',
          errors: issues,
        });
      }

      const updated = await settingService.updateSettings(validation.data);
      res.json({
        success: true,
        message: 'Ustawienia zostały zaktualizowane pomyślnie',
        data: updated,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message || 'Błąd podczas aktualizacji ustawień',
      });
    }
  }
}

module.exports = new SettingController();
