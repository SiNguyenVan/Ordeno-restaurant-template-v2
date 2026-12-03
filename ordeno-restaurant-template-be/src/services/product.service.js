const productRepository = require('../repositories/product.repository');
const { slugify } = require('../utils/slug.util');

class ProductService {
  async getProducts(filters) {
    return productRepository.findAll(filters);
  }

  async getRandomProducts(limit = 8) {
    return productRepository.findRandom(limit);
  }

  async getAdminProducts(filters) {
    return productRepository.findAllForAdmin(filters);
  }

  async getProductById(id) {
    const product = productRepository.findById(id);
    if (!product) {
      const error = new Error('Nie znaleziono produktu.');
      error.statusCode = 404;
      throw error;
    }

    // Lấy các nhóm modifiers liên kết
    const modifierGroups = productRepository.findModifierGroupsByProductId(id);

    // Lấy options chi tiết cho từng nhóm
    const modifiers = modifierGroups.map(group => ({
      ...group,
      options: productRepository.findModifierOptionsByGroupId(group.id)
    }));

    // Lấy combo items nếu sản phẩm là Combo
    let comboItems = [];
    if (product.is_combo) {
      comboItems = productRepository.findComboItemsByProductId(id);
    }

    return {
      ...product,
      modifiers,
      combo_items: comboItems
    };
  }

  async createProduct(data) {
    // Tự động sinh slug bằng thư viện slugify, không nhận từ client
    let baseSlug = slugify(data.name);
    if (!baseSlug) baseSlug = `mon-an-${Date.now()}`;
    let uniqueSlug = baseSlug;
    let count = 1;
    while (productRepository.findBySlug(uniqueSlug)) {
      uniqueSlug = `${baseSlug}-${count++}`;
    }

    const { slug: _userSlug, ...rest } = data;
    const newProduct = productRepository.create({
      ...rest,
      slug: uniqueSlug,
    });

    return newProduct;
  }

  async updateProduct(id, data) {
    const existing = productRepository.findById(id);
    if (!existing) {
      const error = new Error('Nie znaleziono produktu do zaktualizowania.');
      error.statusCode = 404;
      throw error;
    }

    let slug = existing.slug;
    if (data.name && data.name.trim() !== existing.name) {
      let baseSlug = slugify(data.name);
      if (!baseSlug) baseSlug = `mon-an-${id}`;
      let uniqueSlug = baseSlug;
      let count = 1;
      while (productRepository.findBySlug(uniqueSlug, id)) {
        uniqueSlug = `${baseSlug}-${count++}`;
      }
      slug = uniqueSlug;
    }

    const { slug: _userSlug, ...rest } = data;
    const updated = productRepository.update(id, {
      ...rest,
      slug,
    });

    return updated;
  }

  async toggleProductField(id, field) {
    const updated = productRepository.toggleField(id, field);
    if (!updated) {
      const error = new Error('Nie znaleziono produktu do aktualizacji statusu.');
      error.statusCode = 404;
      throw error;
    }
    return updated;
  }

  async softDeleteProduct(id) {
    const result = productRepository.softDelete(id);
    if (result.changes === 0) {
      const error = new Error('Nie znaleziono produktu lub został już usunięty.');
      error.statusCode = 404;
      throw error;
    }
    return { success: true, message: 'Produkt został pomyślnie usunięty.' };
  }
}

module.exports = new ProductService();
