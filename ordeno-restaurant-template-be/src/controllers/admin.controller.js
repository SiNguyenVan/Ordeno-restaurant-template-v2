const adminService = require('../services/admin.service');
const orderService = require('../services/order.service');
const productService = require('../services/product.service');
const categoryService = require('../services/category.service');
const voucherService = require('../services/voucher.service');

class AdminController {
  async getDashboard(req, res) {
    try {
      const { timeframe = 'today' } = req.query;
      const data = await adminService.getDashboardData(timeframe);
      res.json({
        success: true,
        message: 'Dane panelu zostały pobrane pomyślnie.',
        data,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message || 'Nie udało się załadować danych panelu.',
      });
    }
  }

  async getAllOrders(req, res) {
    try {
      const query = req.validatedQuery || req.query;
      const result = await orderService.getOrders(query);
      res.json({
        success: true,
        message: 'Zamówienia zostały pobrane pomyślnie.',
        data: {
          items: result.items,
          pagination: result.pagination,
        },
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Nie udało się załadować zamówień.',
      });
    }
  }

  async getOrderById(req, res) {
    try {
      const { id } = req.params;
      const order = await orderService.getOrderById(id);
      res.json({
        success: true,
        message: 'Szczegóły zamówienia zostały pobrane pomyślnie.',
        data: order,
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Nie udało się załadować szczegółów zamówienia.',
      });
    }
  }

  async updateOrderStatus(req, res) {
    try {
      const { id } = req.params;
      const nextStatus = req.body.order_status || req.body.status;
      const note = req.body.note;

      if (!nextStatus) {
        return res.status(400).json({
          success: false,
          message: 'Status zamówienia jest wymagany.',
        });
      }

      const updatedOrder = await orderService.updateOrderStatus(id, nextStatus, note);
      res.json({
        success: true,
        message: `Status zamówienia #${id} został zaktualizowany na "${nextStatus}".`,
        data: updatedOrder,
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Nie udało się zaktualizować statusu zamówienia.',
      });
    }
  }

  async updatePaymentStatus(req, res) {
    try {
      const { id } = req.params;
      const paymentStatus = req.body.payment_status || req.body.paymentStatus;

      if (!paymentStatus) {
        return res.status(400).json({
          success: false,
          message: 'Status płatności jest wymagany.',
        });
      }

      const updatedOrder = await orderService.updatePaymentStatus(id, paymentStatus);
      res.json({
        success: true,
        message: `Status płatności zamówienia #${id} został zaktualizowany na "${paymentStatus}".`,
        data: updatedOrder,
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Nie udało się zaktualizować statusu płatności.',
      });
    }
  }

  // --- Quản lý Sản phẩm cho Admin ---

  async getProducts(req, res) {
    try {
      const {
        page = 1,
        limit = 10,
        search = '',
        category_id,
        is_available,
        sort_by = 'newest',
      } = req.query;

      const result = await productService.getAdminProducts({
        page: Number(page) || 1,
        limit: Number(limit) || 10,
        search,
        category_id,
        is_available,
        sort_by,
      });

      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Nie udało się załadować produktów.',
      });
    }
  }

  async createProduct(req, res) {
    try {
      const newProduct = await productService.createProduct(req.body);
      res.status(201).json({
        success: true,
        message: 'Produkt został utworzony pomyślnie.',
        data: newProduct,
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Nie udało się utworzyć produktu.',
      });
    }
  }

  async updateProduct(req, res) {
    try {
      const { id } = req.params;
      const updated = await productService.updateProduct(Number(id), req.body);
      res.json({
        success: true,
        message: 'Produkt został zaktualizowany pomyślnie.',
        data: updated,
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Nie udało się zaktualizować produktu.',
      });
    }
  }

  async toggleProductField(req, res) {
    try {
      const { id } = req.params;
      const { field } = req.body;
      const updated = await productService.toggleProductField(Number(id), field);
      res.json({
        success: true,
        message: 'Status produktu został zaktualizowany pomyślnie.',
        data: updated,
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Nie udało się zaktualizować statusu produktu.',
      });
    }
  }

  async deleteProduct(req, res) {
    try {
      const { id } = req.params;
      const result = await productService.softDeleteProduct(Number(id));
      res.json({
        success: true,
        message: result.message || 'Produkt został usunięty pomyślnie.',
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Nie udało się usunąć produktu.',
      });
    }
  }

  // --- Quản lý Danh mục cho Admin ---

  async getAllCategories(req, res) {
    try {
      const categories = await categoryService.getAllCategoriesForAdmin();
      res.json({
        success: true,
        data: categories,
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Nie udało się załadować kategorii.',
      });
    }
  }

  async createCategory(req, res) {
    try {
      const newCategory = await categoryService.createCategory(req.body);
      res.status(201).json({
        success: true,
        message: 'Kategoria została utworzona pomyślnie.',
        data: newCategory,
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Nie udało się utworzyć kategorii.',
      });
    }
  }

  async updateCategory(req, res) {
    try {
      const { id } = req.params;
      const updated = await categoryService.updateCategory(Number(id), req.body);
      res.json({
        success: true,
        message: 'Kategoria została zaktualizowana pomyślnie.',
        data: updated,
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Nie udało się zaktualizować kategorii.',
      });
    }
  }

  async toggleCategoryActive(req, res) {
    try {
      const { id } = req.params;
      const updated = await categoryService.toggleCategoryActive(Number(id));
      res.json({
        success: true,
        message: 'Status kategorii został zaktualizowany pomyślnie.',
        data: updated,
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Nie udało się zaktualizować statusu kategorii.',
      });
    }
  }

  async deleteCategory(req, res) {
    try {
      const { id } = req.params;
      const result = await categoryService.deleteCategory(Number(id));
      res.json({
        success: true,
        message: result.message || 'Kategoria została usunięta pomyślnie.',
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Nie udało się usunąć kategorii.',
      });
    }
  }

  // --- Quản lý Vouchers cho Admin ---

  async getAllVouchers(req, res) {
    try {
      const vouchers = await voucherService.getAllVouchersForAdmin();
      res.json({
        success: true,
        data: vouchers,
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Nie udało się załadować kuponów.',
      });
    }
  }

  async createVoucher(req, res) {
    try {
      const newVoucher = await voucherService.createVoucher(req.body);
      res.status(201).json({
        success: true,
        message: 'Kupon został utworzony pomyślnie.',
        data: newVoucher,
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Nie udało się utworzyć kuponu.',
      });
    }
  }

  async updateVoucher(req, res) {
    try {
      const { id } = req.params;
      const updated = await voucherService.updateVoucher(Number(id), req.body);
      res.json({
        success: true,
        message: 'Kupon został zaktualizowany pomyślnie.',
        data: updated,
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Nie udało się zaktualizować kuponu.',
      });
    }
  }

  async toggleVoucherActive(req, res) {
    try {
      const { id } = req.params;
      const updated = await voucherService.toggleVoucherActive(Number(id));
      res.json({
        success: true,
        message: 'Status kuponu został zaktualizowany pomyślnie.',
        data: updated,
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Nie udało się zaktualizować statusu kuponu.',
      });
    }
  }

  async deleteVoucher(req, res) {
    try {
      const { id } = req.params;
      const result = await voucherService.deleteVoucher(Number(id));
      res.json({
        success: true,
        message: result.message || 'Kupon został usunięty pomyślnie.',
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Nie udało się usunąć kuponu.',
      });
    }
  }
}

module.exports = new AdminController();
