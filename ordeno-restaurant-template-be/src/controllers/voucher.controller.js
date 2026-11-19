const voucherService = require('../services/voucher.service');

class VoucherController {
  async getVouchers(req, res) {
    try {
      const vouchers = await voucherService.getAllActiveVouchers();
      res.json({
        success: true,
        data: vouchers
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message
      });
    }
  }

  async validateVoucher(req, res) {
    try {
      const { code, order_amount = 0 } = req.body;
      const result = await voucherService.validateVoucher(code, order_amount);
      res.json({
        success: true,
        data: {
          code: result.code,
          title: result.title,
          discount_amount: result.discount_amount
        }
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        message: error.message
      });
    }
  }
}

module.exports = new VoucherController();
