const voucherRepository = require('../repositories/voucher.repository');
const { VOUCHER_DISCOUNT_TYPE } = require('../constants/enums');

class VoucherService {
  async getAllActiveVouchers() {
    return voucherRepository.findAllActive();
  }

  async getAllVouchersForAdmin() {
    return voucherRepository.findAllForAdmin();
  }

  async getVoucherById(id) {
    const voucher = voucherRepository.findById(id);
    if (!voucher) {
      const error = new Error('Voucher not found');
      error.statusCode = 404;
      throw error;
    }
    return voucher;
  }

  async createVoucher(data) {
    const cleanCode = data.code.trim().toUpperCase();
    const existing = voucherRepository.findByCodeExact(cleanCode);
    if (existing) {
      const error = new Error(`Voucher code "${cleanCode}" already exists.`);
      error.statusCode = 400;
      throw error;
    }

    if (data.discount_type === VOUCHER_DISCOUNT_TYPE.PERCENT && data.discount_value > 100) {
      const error = new Error('Percentage discount cannot exceed 100%.');
      error.statusCode = 400;
      throw error;
    }

    const created = voucherRepository.create({
      ...data,
      code: cleanCode,
    });
    return created;
  }

  async updateVoucher(id, data) {
    const existing = voucherRepository.findById(id);
    if (!existing) {
      const error = new Error('Voucher not found');
      error.statusCode = 404;
      throw error;
    }

    let cleanCode = existing.code;
    if (data.code) {
      cleanCode = data.code.trim().toUpperCase();
      const duplicate = voucherRepository.findByCodeExact(cleanCode, id);
      if (duplicate) {
        const error = new Error(`Voucher code "${cleanCode}" already exists.`);
        error.statusCode = 400;
        throw error;
      }
    }

    if (data.discount_type === VOUCHER_DISCOUNT_TYPE.PERCENT && data.discount_value > 100) {
      const error = new Error('Percentage discount cannot exceed 100%.');
      error.statusCode = 400;
      throw error;
    }

    const updated = voucherRepository.update(id, {
      ...data,
      code: cleanCode,
    });
    return updated;
  }

  async toggleVoucherActive(id) {
    const updated = voucherRepository.toggleActive(id);
    if (!updated) {
      const error = new Error('Voucher not found');
      error.statusCode = 404;
      throw error;
    }
    return updated;
  }

  async deleteVoucher(id) {
    const result = voucherRepository.softDelete(id);
    if (result.changes === 0) {
      const error = new Error('Voucher not found or already deleted');
      error.statusCode = 404;
      throw error;
    }
    return { success: true, message: 'Voucher deleted successfully' };
  }

  async validateVoucher(code, orderAmount = 0) {
    if (!code) {
      const error = new Error('Please provide a voucher code');
      error.statusCode = 400;
      throw error;
    }

    const cleanCode = code.toUpperCase().trim();
    const voucher = voucherRepository.findByCode(cleanCode);

    if (!voucher) {
      const error = new Error('Voucher code does not exist or has expired');
      error.statusCode = 404;
      throw error;
    }

    if (orderAmount < voucher.min_order_amount) {
      const error = new Error(
        `This voucher is only valid for orders from ${voucher.min_order_amount.toLocaleString('en-US')} VND`
      );
      error.statusCode = 400;
      throw error;
    }

    let discount = 0;
    if (voucher.discount_type === VOUCHER_DISCOUNT_TYPE.PERCENT) {
      discount = Math.round((orderAmount * voucher.discount_value) / 100);
      if (voucher.max_discount_amount && discount > voucher.max_discount_amount) {
        discount = voucher.max_discount_amount;
      }
    } else {
      discount = voucher.discount_value;
    }

    return {
      voucher,
      code: voucher.code,
      title: voucher.title,
      discount_amount: discount,
    };
  }
}

module.exports = new VoucherService();
