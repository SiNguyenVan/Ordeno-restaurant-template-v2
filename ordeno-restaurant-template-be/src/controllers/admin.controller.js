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
        message: 'Dashboard data retrieved successfully.',
        data,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to load dashboard data.',
      });
    }
  }

  async getAllOrders(req, res) {
    try {
      const query = req.validatedQuery || req.query;
      const result = await orderService.getOrders(query);
      res.json({
        success: true,
        message: 'Orders retrieved successfully.',
        data: {
          items: result.items,
          pagination: result.pagination,
        },
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Failed to load orders.',
      });
    }
  }

  async getOrderById(req, res) {
    try {
      const { id } = req.params;
      const order = await orderService.getOrderById(id);
      res.json({
        success: true,
        message: 'Order details retrieved successfully.',
        data: order,
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Failed to load order details.',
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
          message: 'Order status is required.',
        });
      }

      const updatedOrder = await orderService.updateOrderStatus(id, nextStatus, note);
      res.json({
        success: true,
        message: `Order #${id} status updated to "${nextStatus}".`,
        data: updatedOrder,
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Failed to update order status.',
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
          message: 'Payment status is required.',
        });
      }

      const updatedOrder = await orderService.updatePaymentStatus(id, paymentStatus);
      res.json({
        success: true,
        message: `Order #${id} payment status updated to "${paymentStatus}".`,
        data: updatedOrder,
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Failed to update payment status.',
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
        message: error.message || 'Failed to load products.',
      });
    }
  }

  async createProduct(req, res) {
    try {
      const newProduct = await productService.createProduct(req.body);
      res.status(201).json({
        success: true,
        message: 'Product created successfully.',
        data: newProduct,
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Failed to create product.',
      });
    }
  }

  async updateProduct(req, res) {
    try {
      const { id } = req.params;
      const updated = await productService.updateProduct(Number(id), req.body);
      res.json({
        success: true,
        message: 'Product updated successfully.',
        data: updated,
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Failed to update product.',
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
        message: 'Product status updated successfully.',
        data: updated,
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Failed to update product status.',
      });
    }
  }

  async deleteProduct(req, res) {
    try {
      const { id } = req.params;
      const result = await productService.softDeleteProduct(Number(id));
      res.json({
        success: true,
        message: result.message || 'Product deleted successfully.',
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Failed to delete product.',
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
        message: error.message || 'Failed to load categories.',
      });
    }
  }

  async createCategory(req, res) {
    try {
      const newCategory = await categoryService.createCategory(req.body);
      res.status(201).json({
        success: true,
        message: 'Category created successfully.',
        data: newCategory,
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Failed to create category.',
      });
    }
  }

  async updateCategory(req, res) {
    try {
      const { id } = req.params;
      const updated = await categoryService.updateCategory(Number(id), req.body);
      res.json({
        success: true,
        message: 'Category updated successfully.',
        data: updated,
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Failed to update category.',
      });
    }
  }

  async toggleCategoryActive(req, res) {
    try {
      const { id } = req.params;
      const updated = await categoryService.toggleCategoryActive(Number(id));
      res.json({
        success: true,
        message: 'Category status updated successfully.',
        data: updated,
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Failed to update category status.',
      });
    }
  }

  async deleteCategory(req, res) {
    try {
      const { id } = req.params;
      const result = await categoryService.deleteCategory(Number(id));
      res.json({
        success: true,
        message: result.message || 'Category deleted successfully.',
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Failed to delete category.',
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
        message: error.message || 'Failed to load vouchers.',
      });
    }
  }

  async createVoucher(req, res) {
    try {
      const newVoucher = await voucherService.createVoucher(req.body);
      res.status(201).json({
        success: true,
        message: 'Voucher created successfully.',
        data: newVoucher,
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Failed to create voucher.',
      });
    }
  }

  async updateVoucher(req, res) {
    try {
      const { id } = req.params;
      const updated = await voucherService.updateVoucher(Number(id), req.body);
      res.json({
        success: true,
        message: 'Voucher updated successfully.',
        data: updated,
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Failed to update voucher.',
      });
    }
  }

  async toggleVoucherActive(req, res) {
    try {
      const { id } = req.params;
      const updated = await voucherService.toggleVoucherActive(Number(id));
      res.json({
        success: true,
        message: 'Voucher status updated successfully.',
        data: updated,
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Failed to update voucher status.',
      });
    }
  }

  async deleteVoucher(req, res) {
    try {
      const { id } = req.params;
      const result = await voucherService.deleteVoucher(Number(id));
      res.json({
        success: true,
        message: result.message || 'Voucher deleted successfully.',
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || 'Failed to delete voucher.',
      });
    }
  }
}

module.exports = new AdminController();
