const { z } = require('zod');
const { VOUCHER_DISCOUNT_TYPE, VOUCHER_DISCOUNT_TYPES } = require('../constants/enums');

const voucherSchema = z
  .object({
    code: z
      .string({ required_error: 'Kod kuponu jest wymagany' })
      .trim()
      .toUpperCase()
      .min(3, 'Kod kuponu musi mieć co najmniej 3 znaki')
      .max(30, 'Kod kuponu nie może przekraczać 30 znaków')
      .regex(/^[A-Z0-9_-]+$/, 'Kod kuponu może zawierać wyłącznie wielkie litery, cyfry, myślniki (-) i podkreślenia (_)'),
    title: z
      .string({ required_error: 'Nazwa kuponu jest wymagana' })
      .trim()
      .min(2, 'Nazwa kuponu musi mieć co najmniej 2 znaki')
      .max(150, 'Nazwa kuponu nie może przekraczać 150 znaków'),
    description: z.string().trim().max(500, 'Opis nie może przekraczać 500 znaków').optional().nullable(),
    discount_type: z.enum(VOUCHER_DISCOUNT_TYPES, {
      required_error: 'Typ rabatu musi mieć wartość PERCENT lub FIXED',
    }),
    discount_value: z.coerce
      .number({ required_error: 'Wartość rabatu jest wymagana', invalid_type_error: 'Wartość rabatu musi być liczbą' })
      .min(1, 'Wartość rabatu musi być większa od 0'),
    min_order_amount: z.coerce
      .number({ invalid_type_error: 'Minimalna kwota zamówienia musi być liczbą' })
      .min(0, 'Minimalna kwota zamówienia nie może być ujemna')
      .default(0),
    max_discount_amount: z.preprocess(
      (val) => (val === '' || val === undefined ? null : val),
      z.coerce.number({ invalid_type_error: 'Maksymalny rabat musi być liczbą' }).min(0, 'Maksymalny rabat nie może być ujemny').nullable().optional()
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
      .number({ invalid_type_error: 'Limit użyć musi być liczbą' })
      .int('Limit użyć musi być liczbą całkowitą')
      .min(1, 'Limit użyć musi wynosić co najmniej 1')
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
      message: 'Rabat procentowy nie może przekraczać 100%',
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
      message: 'Data zakończenia musi być późniejsza lub równa dacie rozpoczęcia',
      path: ['end_date'],
    }
  );

const updateVoucherSchema = z
  .object({
    code: z
      .string()
      .trim()
      .toUpperCase()
      .min(3, 'Kod kuponu musi mieć co najmniej 3 znaki')
      .max(30, 'Kod kuponu nie może przekraczać 30 znaków')
      .regex(/^[A-Z0-9_-]+$/, 'Kod kuponu może zawierać wyłącznie wielkie litery, cyfry, myślniki (-) i podkreślenia (_)')
      .optional(),
    title: z.string().trim().min(2, 'Nazwa musi mieć co najmniej 2 znaki').max(150, 'Nazwa nie może przekraczać 150 znaków').optional(),
    description: z.string().trim().max(500, 'Opis nie może przekraczać 500 znaków').optional().nullable(),
    discount_type: z.enum(VOUCHER_DISCOUNT_TYPES).optional(),
    discount_value: z.coerce.number({ invalid_type_error: 'Wartość rabatu musi być liczbą' }).min(1, 'Wartość rabatu musi być większa od 0').optional(),
    min_order_amount: z.coerce.number({ invalid_type_error: 'Minimalna kwota zamówienia musi być liczbą' }).min(0, 'Minimalna kwota zamówienia nie może być ujemna').optional(),
    max_discount_amount: z.preprocess(
      (val) => (val === '' || val === undefined ? null : val),
      z.coerce.number({ invalid_type_error: 'Maksymalny rabat musi być liczbą' }).min(0, 'Maksymalny rabat nie może być ujemny').nullable().optional()
    ),
    start_date: z.preprocess(
      (val) => (val === '' || val === undefined ? null : val),
      z.string().nullable().optional()
    ),
    end_date: z.preprocess(
      (val) => (val === '' || val === undefined ? null : val),
      z.string().nullable().optional()
    ),
    usage_limit: z.coerce.number({ invalid_type_error: 'Limit użyć musi być liczbą' }).int('Limit użyć musi być liczbą całkowitą').min(1, 'Limit użyć musi wynosić co najmniej 1').optional(),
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
      message: 'Rabat procentowy nie może przekraczać 100%',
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
      message: 'Data zakończenia musi być późniejsza lub równa dacie rozpoczęcia',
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
        message: formattedErrors[0]?.message || 'Nieprawidłowe dane żądania',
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
