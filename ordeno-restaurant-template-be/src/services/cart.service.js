const db = require('../config/db');
const productRepository = require('../repositories/product.repository');
const voucherService = require('./voucher.service');
const { DELIVERY_METHOD, PRODUCT_STATUS, DELETE_STATUS } = require('../constants/enums');

class CartService {
  /**
   * Tính toán lại giá tiền của toàn bộ giỏ hàng theo dữ liệu trực tiếp từ Database
   * @param {Object} param0 - { items, voucher_code, delivery_mode }
   * @returns {Object} Kết quả tính toán giỏ hàng kèm cảnh báo
   */
  async calculateCart({ items = [], voucher_code = null, delivery_mode = DELIVERY_METHOD.DELIVERY }) {
    const calculatedItems = [];
    const warnings = [];
    let cartSubtotal = 0;

    for (const item of items) {
      const product = productRepository.findById(item.id);

      if (
        !product ||
        product.is_deleted === DELETE_STATUS.DELETED ||
        product.is_available === PRODUCT_STATUS.UNAVAILABLE
      ) {
        const displayName = product?.name || item.name || `Pozycja #${item.id}`;

        calculatedItems.push({
          id: item.id,
          cart_item_id: item.cart_item_id,
          product_name: displayName,
          unit_price: 0,
          base_price: 0,
          modifiers_extra: 0,
          item_total: 0,
          quantity: Math.max(1, Number(item.quantity) || 1),
          is_available: false,
          is_invalid: true,
          image_url: product?.image_url || null,
          options: item.options || {},
          note: item.note || '',
          applied_modifiers: [],
        });
        continue;
      }

      // Tra cứu và tính toán phụ phí Modifier Options trực tiếp từ DB
      let modifiersExtra = 0;
      const appliedModifierDetails = [];
      let modifierIds = [];

      if (Array.isArray(item.modifier_option_ids) && item.modifier_option_ids.length > 0) {
        modifierIds = item.modifier_option_ids.map(Number).filter((id) => id > 0);
      } else if (item.options) {
        if (Array.isArray(item.options.modifier_option_ids)) {
          modifierIds = item.options.modifier_option_ids.map(Number).filter((id) => id > 0);
        } else if (Array.isArray(item.options.modifierOptionIds)) {
          modifierIds = item.options.modifierOptionIds.map(Number).filter((id) => id > 0);
        } else if (item.options.modifiers && typeof item.options.modifiers === 'object') {
          modifierIds = Object.values(item.options.modifiers).flat().map(Number).filter((id) => id > 0);
        }
      }

      const itemNote = item.note || item.options?.note || '';

      // Tra cứu và tính toán phụ phí từng tùy chọn (Options) riêng biệt của món ăn này
      for (const modId of modifierIds) {
        const mod = db.prepare(`
          SELECT mo.id, mo.name, mo.price_modifier, mo.is_available, mo.is_deleted, mg.name AS group_name
          FROM modifier_options mo
          JOIN modifier_groups mg ON mg.id = mo.group_id
          WHERE mo.id = ?
        `).get(modId);

        if (mod) {
          modifiersExtra += Number(mod.price_modifier || 0);
          appliedModifierDetails.push({
            id: mod.id,
            name: mod.name,
            group_name: mod.group_name,
            price_modifier: Number(mod.price_modifier || 0),
          });
        }
      }

      const basePrice = Number(product.price);
      const unitPrice = basePrice + modifiersExtra;
      const quantity = Math.max(1, Number(item.quantity) || 1);
      const itemTotal = unitPrice * quantity;

      cartSubtotal += itemTotal;

      calculatedItems.push({
        id: product.id,
        cart_item_id: item.cart_item_id,
        product_name: product.name,
        slug: product.slug,
        image_url: product.image_url,
        base_price: basePrice,
        original_price: product.original_price ? Number(product.original_price) : null,
        modifiers_extra: modifiersExtra,
        unit_price: unitPrice,
        quantity,
        item_total: itemTotal,
        options: item.options || {},
        note: itemNote,
        applied_modifiers: appliedModifierDetails,
        is_available: true,
        is_invalid: false,
      });
    }

    // Kiểm tra Voucher từ DB (số lượt đã dùng, giá trị đơn tối thiểu, mức giảm tối đa)
    let discountAmount = 0;
    let appliedVoucher = null;

    if (voucher_code) {
      try {
        const voucherRes = await voucherService.validateVoucher(voucher_code, cartSubtotal);
        if (voucherRes && voucherRes.voucher) {
          const v = voucherRes.voucher;
          const usageLimit = Number(v.usage_limit || 0);
          const usedCount = Number(v.used_count || 0);
          const minOrderAmount = Number(v.min_order_amount || 0);
          const maxDiscountAmount =
            v.max_discount_amount !== null && v.max_discount_amount !== undefined
              ? Number(v.max_discount_amount)
              : null;

          if (usageLimit > 0 && usedCount >= usageLimit) {
            throw new Error('Ten voucher osiągnął maksymalny limit użyć.');
          }

          if (cartSubtotal < minOrderAmount) {
            throw new Error(
              `Ten voucher jest ważny tylko dla zamówień od ${minOrderAmount.toLocaleString('pl-PL')} PLN.`
            );
          }

          let finalDiscount = Number(voucherRes.discount_amount || 0);
          if (maxDiscountAmount !== null && maxDiscountAmount > 0 && finalDiscount > maxDiscountAmount) {
            finalDiscount = maxDiscountAmount;
          }
          finalDiscount = Math.max(0, Math.min(finalDiscount, cartSubtotal));

          discountAmount = finalDiscount;
          appliedVoucher = {
            id: v.id,
            code: voucherRes.code,
            title: voucherRes.title,
            discount_type: v.discount_type,
            discount_amount: discountAmount,
            min_order_amount: minOrderAmount,
            max_discount_amount: maxDiscountAmount,
            usage_limit: usageLimit,
            used_count: usedCount,
            remaining_uses: usageLimit > 0 ? Math.max(0, usageLimit - usedCount) : null,
          };
        }
      } catch (voucherErr) {
        warnings.push(`Voucher "${voucher_code}": ${voucherErr.message}`);
      }
    }

    const totalAmount = Math.max(0, cartSubtotal - discountAmount);

    return {
      items: calculatedItems,
      cart_subtotal: cartSubtotal,
      discount_amount: discountAmount,
      applied_voucher: appliedVoucher,
      total_amount: totalAmount,
      delivery_mode,
      warnings,
      calculated_at: new Date().toISOString(),
    };
  }
}

module.exports = new CartService();
