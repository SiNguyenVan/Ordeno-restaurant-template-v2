const { z } = require('zod');
const { DELIVERY_METHOD, DELIVERY_METHODS } = require('../constants/enums');

const calculateCartSchema = z.object({
  items: z
    .array(
      z.object({
        id: z.coerce.number().int().positive('Identyfikator produktu musi być liczbą dodatnią'),
        cart_item_id: z.string().optional(),
        quantity: z.coerce.number().int().min(1, 'Ilość musi wynosić co najmniej 1'),
        modifier_option_ids: z.array(z.coerce.number().int().positive()).optional().default([]),
        options: z.record(z.any()).optional().default({}),
        note: z.string().optional().nullable().default(''),
      })
    )
    .default([]),
  voucher_code: z.string().trim().optional().nullable().default(null),
  delivery_mode: z.enum(DELIVERY_METHODS).default(DELIVERY_METHOD.DELIVERY),
});

module.exports = {
  calculateCartSchema,
};
