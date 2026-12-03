const categoryRepository = require('../repositories/category.repository');
const { slugify } = require('../utils/slug.util');

class CategoryService {
  async getAllActiveCategories() {
    return categoryRepository.findAllActive();
  }

  async getAllCategoriesForAdmin() {
    return categoryRepository.findAllForAdmin();
  }

  async getCategoryById(id) {
    const category = categoryRepository.findById(id);
    if (!category) {
      const error = new Error('Nie znaleziono kategorii.');
      error.statusCode = 404;
      throw error;
    }
    return category;
  }

  async createCategory(data) {
    // Tự động sinh slug từ name bằng thư viện slugify, không cho người dùng nhập
    let baseSlug = slugify(data.name);
    if (!baseSlug) baseSlug = `danh-muc-${Date.now()}`;
    let uniqueSlug = baseSlug;
    let count = 1;
    while (categoryRepository.findBySlug(uniqueSlug)) {
      uniqueSlug = `${baseSlug}-${count++}`;
    }

    const { slug: _userSlug, ...rest } = data;
    const newCategory = categoryRepository.create({
      ...rest,
      slug: uniqueSlug,
    });
    return newCategory;
  }

  async updateCategory(id, data) {
    const existing = categoryRepository.findById(id);
    if (!existing) {
      const error = new Error('Nie znaleziono kategorii do zaktualizowania.');
      error.statusCode = 404;
      throw error;
    }

    let slug = existing.slug;
    // Tự động tạo lại slug nếu name thay đổi bằng thư viện slugify
    if (data.name && data.name.trim() !== existing.name) {
      let baseSlug = slugify(data.name);
      let uniqueSlug = baseSlug;
      let count = 1;
      while (categoryRepository.findBySlug(uniqueSlug, id)) {
        uniqueSlug = `${baseSlug}-${count++}`;
      }
      slug = uniqueSlug;
    }

    const { slug: _userSlug, ...rest } = data;
    const updated = categoryRepository.update(id, {
      ...rest,
      slug,
    });
    return updated;
  }

  async toggleCategoryActive(id) {
    const updated = categoryRepository.toggleActive(id);
    if (!updated) {
      const error = new Error('Nie znaleziono kategorii.');
      error.statusCode = 404;
      throw error;
    }
    return updated;
  }

  async deleteCategory(id) {
    const result = categoryRepository.softDelete(id);
    if (result.changes === 0) {
      const error = new Error('Nie znaleziono kategorii lub została już usunięta.');
      error.statusCode = 404;
      throw error;
    }
    return { success: true, message: 'Kategoria została pomyślnie usunięta.' };
  }
}

module.exports = new CategoryService();
