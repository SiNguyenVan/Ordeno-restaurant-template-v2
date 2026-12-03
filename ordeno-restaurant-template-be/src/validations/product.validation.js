const { z } = require('zod');

const productSchema = z.object({
  name: z
    .string({ required_error: 'Nazwa produktu jest wymagana' })
    .trim()
    .min(2, 'Nazwa produktu musi mieć co najmniej 2 znaki')
    .max(150, 'Nazwa produktu nie może przekraczać 150 znaków'),
  category_id: z.coerce
    .number({ required_error: 'Wybierz prawidłową kategorię' })
    .int('Nieprawidłowy identyfikator kategorii')
    .positive('Wybierz prawidłową kategorię'),
  price: z.coerce
    .number({ required_error: 'Cena produktu jest wymagana', invalid_type_error: 'Cena produktu musi być liczbą' })
    .min(1000, 'Cena musi być większa lub równa 1000'),
  original_price: z.coerce
    .number({ invalid_type_error: 'Cena pierwotna musi być liczbą' })
    .min(1000, 'Cena pierwotna musi być większa lub równa 1000')
    .optional()
    .nullable(),
  description: z.string().trim().max(1000, 'Opis nie może przekraczać 1000 znaków').optional().nullable(),
  image_url: z
    .string()
    .trim()
    .optional()
    .nullable(),
  prep_time_minutes: z.coerce
    .number()
    .int()
    .min(1, 'Czas przygotowania musi wynosić co najmniej 1 minutę')
    .default(15),
  is_featured: z.coerce.boolean().optional().default(false),
  is_combo: z.coerce.boolean().optional().default(false),
  is_available: z.coerce.boolean().optional().default(true),
});

const updateProductSchema = z.object({
  name: z.string().trim().min(2, 'Nazwa produktu musi mieć co najmniej 2 znaki').max(150).optional(),
  category_id: z.coerce.number().int().positive('Wybierz prawidłową kategorię').optional(),
  price: z.coerce.number().min(0, 'Cena musi być większa lub równa 0').optional(),
  original_price: z.coerce.number().min(0, 'Cena pierwotna musi być większa lub równa 0').optional().nullable(),
  description: z.string().trim().max(1000).optional().nullable(),
  image_url: z.string().trim().optional().nullable(),
  prep_time_minutes: z.coerce.number().int().min(1).optional(),
  is_featured: z.coerce.boolean().optional(),
  is_combo: z.coerce.boolean().optional(),
  is_available: z.coerce.boolean().optional(),
});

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
  productSchema,
  updateProductSchema,
  validate,
};
