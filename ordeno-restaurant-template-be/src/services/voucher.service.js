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
      const error = new Error('Nie znaleziono vouchera.');
      error.statusCode = 404;
      throw error;
    }
    return voucher;
  }

  async createVoucher(data) {
    const cleanCode = data.code.trim().toUpperCase();
    const existing = voucherRepository.findByCodeExact(cleanCode);
    if (existing) {
      const error = new Error(`Kod vouchera "${cleanCode}" już istnieje.`);
      error.statusCode = 400;
      throw error;
    }

    if (data.discount_type === VOUCHER_DISCOUNT_TYPE.PERCENT && data.discount_value > 100) {
      const error = new Error('Rabat procentowy nie może przekraczać 100%.');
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
      const error = new Error('Nie znaleziono vouchera.');
      error.statusCode = 404;
      throw error;
    }

    let cleanCode = existing.code;
    if (data.code) {
      cleanCode = data.code.trim().toUpperCase();
      const duplicate = voucherRepository.findByCodeExact(cleanCode, id);
      if (duplicate) {
        const error = new Error(`Kod vouchera "${cleanCode}" już istnieje.`);
        error.statusCode = 400;
        throw error;
      }
    }

    if (data.discount_type === VOUCHER_DISCOUNT_TYPE.PERCENT && data.discount_value > 100) {
      const error = new Error('Rabat procentowy nie może przekraczać 100%.');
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
      const error = new Error('Nie znaleziono vouchera.');
      error.statusCode = 404;
      throw error;
    }
    return updated;
  }

  async deleteVoucher(id) {
    const result = voucherRepository.softDelete(id);
    if (result.changes === 0) {
      const error = new Error('Nie znaleziono vouchera lub został już usunięty.');
      error.statusCode = 404;
      throw error;
    }
    return { success: true, message: 'Voucher został pomyślnie usunięty.' };
  }

  async validateVoucher(code, orderAmount = 0) {
    if (!code) {
      const error = new Error('Proszę podać kod vouchera.');
      error.statusCode = 400;
      throw error;
    }

    const cleanCode = code.toUpperCase().trim();
    const voucher = voucherRepository.findByCode(cleanCode);

    if (!voucher) {
      const error = new Error('Kod vouchera nie istnieje lub wygasł.');
      error.statusCode = 404;
      throw error;
    }

    const now = new Date();
    if (voucher.start_date && new Date(voucher.start_date) > now) {
      const error = new Error('Ten voucher nie jest jeszcze aktywny.');
      error.statusCode = 400;
      throw error;
    }
    if (voucher.end_date && new Date(voucher.end_date) < now) {
      const error = new Error('Ten voucher wygasł.');
      error.statusCode = 400;
      throw error;
    }

    // Kiểm tra số lượng đã dùng so với giới hạn sử dụng (usage_limit)
    const usageLimit = Number(voucher.usage_limit || 0);
    const usedCount = Number(voucher.used_count || 0);
    if (usageLimit > 0 && usedCount >= usageLimit) {
      const error = new Error('Ten voucher osiągnął maksymalny limit użyć.');
      error.statusCode = 400;
      throw error;
    }

    // Kiểm tra giá trị đơn tối thiểu (min_order_amount)
    const normalizedAmount = Math.max(0, Number(orderAmount) || 0);
    const minOrderAmount = Number(voucher.min_order_amount || 0);
    if (normalizedAmount < minOrderAmount) {
      const error = new Error(
        `Ten voucher jest ważny tylko dla zamówień od ${minOrderAmount.toLocaleString('pl-PL')} PLN.`
      );
      error.statusCode = 400;
      throw error;
    }

    // Tính số tiền giảm và áp trần giảm tối đa (max_discount_amount) + không vượt quá giá trị đơn
    let discount = 0;
    if (voucher.discount_type === VOUCHER_DISCOUNT_TYPE.PERCENT) {
      discount = Math.round((normalizedAmount * Number(voucher.discount_value || 0)) / 100);
    } else {
      discount = Number(voucher.discount_value || 0);
    }

    const maxDiscountAmount =
      voucher.max_discount_amount !== null && voucher.max_discount_amount !== undefined
        ? Number(voucher.max_discount_amount)
        : null;

    if (maxDiscountAmount !== null && maxDiscountAmount > 0 && discount > maxDiscountAmount) {
      discount = maxDiscountAmount;
    }

    discount = Math.max(0, Math.min(discount, normalizedAmount));

    return {
      voucher,
      code: voucher.code,
      title: voucher.title,
      discount_amount: discount,
      min_order_amount: minOrderAmount,
      max_discount_amount: maxDiscountAmount,
      usage_limit: usageLimit,
      used_count: usedCount,
      remaining_uses: usageLimit > 0 ? Math.max(0, usageLimit - usedCount) : null,
    };
  }
}

module.exports = new VoucherService();
