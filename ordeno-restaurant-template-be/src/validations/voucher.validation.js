const { z } = require('zod');
const { VOUCHER_DISCOUNT_TYPE, VOUCHER_DISCOUNT_TYPES } = require('../constants/enums');

const voucherSchema = z
  .object({
    code: z
      .string({ required_error: 'Voucher code is required' })
      .trim()
      .toUpperCase()
      .min(3, 'Voucher code must be at least 3 characters')
      .max(30, 'Voucher code must not exceed 30 characters')
      .regex(/^[A-Z0-9_-]+$/, 'Voucher code can only contain uppercase letters, numbers, hyphens (-), and underscores (_)'),
    title: z
      .string({ required_error: 'Voucher title is required' })
      .trim()
      .min(2, 'Voucher title must be at least 2 characters')
      .max(150, 'Voucher title must not exceed 150 characters'),
    description: z.string().trim().max(500, 'Description must not exceed 500 characters').optional().nullable(),
    discount_type: z.enum(VOUCHER_DISCOUNT_TYPES, {
      required_error: 'Discount type must be PERCENT or FIXED',
    }),
    discount_value: z.coerce
      .number({ required_error: 'Discount value is required', invalid_type_error: 'Discount value must be a number' })
      .min(1, 'Discount value must be greater than 0'),
    min_order_amount: z.coerce
      .number({ invalid_type_error: 'Minimum order amount must be a number' })
      .min(0, 'Minimum order amount cannot be negative')
      .default(0),
    max_discount_amount: z.preprocess(
      (val) => (val === '' || val === undefined ? null : val),
      z.coerce.number({ invalid_type_error: 'Maximum discount must be a number' }).min(0, 'Maximum discount cannot be negative').nullable().optional()
    ),
    start_date: z.preprocess(
      (val) => (val === '' || val === undefined ? null : val),
      z.string().nullable().optional()
    ),
    end_date: z.preprocess(
      (val) => (val === '' || val === undefined ? null : val),
      z.string().nullable().optional()
    ),
    usage_limit: z.coerce
      .number({ invalid_type_error: 'Usage limit must be a number' })
      .int('Usage limit must be an integer')
      .min(1, 'Usage limit must be at least 1')
      .default(100),
    is_active: z.coerce.boolean().optional().default(true),
  })
  .refine(
    (data) => {
      if (data.discount_type === VOUCHER_DISCOUNT_TYPE.PERCENT) {
        return Number(data.discount_value) <= 100;
      }
      return true;
    },
    {
      message: 'Percentage discount cannot exceed 100%',
      path: ['discount_value'],
    }
  )
  .refine(
    (data) => {
      if (data.start_date && data.end_date) {
        return new Date(data.end_date) >= new Date(data.start_date);
      }
      return true;
    },
    {
      message: 'End date must be greater than or equal to start date',
      path: ['end_date'],
    }
  );

const updateVoucherSchema = z
  .object({
    code: z
      .string()
      .trim()
      .toUpperCase()
      .min(3, 'Voucher code must be at least 3 characters')
      .max(30, 'Voucher code must not exceed 30 characters')
      .regex(/^[A-Z0-9_-]+$/, 'Voucher code can only contain uppercase letters, numbers, hyphens (-), and underscores (_)')
      .optional(),
    title: z.string().trim().min(2, 'Title must be at least 2 characters').max(150, 'Title must not exceed 150 characters').optional(),
    description: z.string().trim().max(500, 'Description must not exceed 500 characters').optional().nullable(),
    discount_type: z.enum(VOUCHER_DISCOUNT_TYPES).optional(),
    discount_value: z.coerce.number({ invalid_type_error: 'Discount value must be a number' }).min(1, 'Discount value must be greater than 0').optional(),
    min_order_amount: z.coerce.number({ invalid_type_error: 'Minimum order amount must be a number' }).min(0, 'Minimum order amount cannot be negative').optional(),
    max_discount_amount: z.preprocess(
      (val) => (val === '' || val === undefined ? null : val),
      z.coerce.number({ invalid_type_error: 'Maximum discount must be a number' }).min(0, 'Maximum discount cannot be negative').nullable().optional()
    ),
    start_date: z.preprocess(
      (val) => (val === '' || val === undefined ? null : val),
      z.string().nullable().optional()
    ),
    end_date: z.preprocess(
      (val) => (val === '' || val === undefined ? null : val),
      z.string().nullable().optional()
    ),
    usage_limit: z.coerce.number({ invalid_type_error: 'Usage limit must be a number' }).int('Usage limit must be an integer').min(1, 'Usage limit must be at least 1').optional(),
    is_active: z.coerce.boolean().optional(),
  })
  .refine(
    (data) => {
      if (data.discount_type === VOUCHER_DISCOUNT_TYPE.PERCENT && data.discount_value !== undefined) {
        return Number(data.discount_value) <= 100;
      }
      return true;
    },
    {
      message: 'Percentage discount cannot exceed 100%',
      path: ['discount_value'],
    }
  )
  .refine(
    (data) => {
      if (data.start_date && data.end_date) {
        return new Date(data.end_date) >= new Date(data.start_date);
      }
      return true;
    },
    {
      message: 'End date must be greater than or equal to start date',
      path: ['end_date'],
    }
  );

/**
 * Middleware factory validate request bằng Zod Schema
 */
const validate = (schema, source = 'body') => (req, res, next) => {
  try {
    const parsed = schema.parse(req[source]);
    req[source] = parsed;
    next();
  } catch (error) {
    if (error.name === 'ZodError') {
      const issues = error.issues || error.errors || [];
      const formattedErrors = issues.map((err) => ({
        field: err.path.join('.'),
        message: err.message,
      }));
      return res.status(400).json({
        success: false,
        message: formattedErrors[0]?.message || 'Invalid request data',
        errors: formattedErrors,
      });
    }
    next(error);
  }
};

module.exports = {
  voucherSchema,
  updateVoucherSchema,
  validate,
};
