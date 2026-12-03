const { z } = require('zod');

const categorySchema = z.object({
  name: z
    .string({ required_error: 'Nazwa kategorii jest wymagana' })
    .trim()
    .min(2, 'Nazwa kategorii musi mieć co najmniej 2 znaki')
    .max(100, 'Nazwa kategorii nie może przekraczać 100 znaków'),
  description: z.string().trim().max(500, 'Opis nie może przekraczać 500 znaków').optional().nullable(),
  image_url: z
    .string()
    .trim()
    .optional()
    .nullable(),
  display_order: z.coerce
    .number({ invalid_type_error: 'Kolejność wyświetlania musi być liczbą' })
    .int('Kolejność wyświetlania musi być liczbą całkowitą')
    .min(0, 'Kolejność wyświetlania musi być większa lub równa 0')
    .default(0),
  is_active: z.coerce.boolean().optional().default(true),
});

const updateCategorySchema = z.object({
  name: z.string().trim().min(2, 'Nazwa kategorii musi mieć co najmniej 2 znaki').max(100).optional(),
  description: z.string().trim().max(500).optional().nullable(),
  image_url: z.string().trim().optional().nullable(),
  display_order: z.coerce.number().int().min(0).optional(),
  is_active: z.coerce.boolean().optional(),
});

module.exports = {
  categorySchema,
  updateCategorySchema,
};
