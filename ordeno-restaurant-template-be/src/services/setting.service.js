const settingRepository = require('../repositories/setting.repository');

class SettingService {
  async getPublicSettings() {
    return settingRepository.getPublicSettings();
  }

  async getGeneralSettings() {
    return settingRepository.getGeneralSettings();
  }

  async getByGroup(groupName) {
    return settingRepository.getByGroup(groupName);
  }

  async getAdminSettings() {
    return settingRepository.getAllAsObject();
  }

  async getAllRows() {
    return settingRepository.getAllRows();
  }

  async getById(id) {
    const setting = settingRepository.getById(id);
    if (!setting) {
      const err = new Error(`Nie znaleziono ustawienia o id ${id}.`);
      err.statusCode = 404;
      throw err;
    }
    return setting;
  }

  async createSetting({ key, value, group_name, description }) {
    const existing = settingRepository.getByKey(key);
    if (existing) {
      const err = new Error(`Klucz ustawienia "${key}" już istnieje.`);
      err.statusCode = 400;
      throw err;
    }

    return settingRepository.create({
      key,
      value,
      group_name: group_name || 'general',
      description: description || null,
    });
  }

  async updateSingleSetting(id, { value, group_name, description }) {
    const existing = settingRepository.getById(id);
    if (!existing) {
      const err = new Error(`Nie znaleziono ustawienia o id ${id}.`);
      err.statusCode = 404;
      throw err;
    }

    return settingRepository.updateById(id, {
      value,
      group_name,
      description,
    });
  }

  async deleteSetting(id) {
    const existing = settingRepository.getById(id);
    if (!existing) {
      const err = new Error(`Nie znaleziono ustawienia o id ${id}.`);
      err.statusCode = 404;
      throw err;
    }

    return settingRepository.deleteById(id);
  }

  async updateSettings(data) {
    return settingRepository.upsertMany(data);
  }
}

module.exports = new SettingService();
