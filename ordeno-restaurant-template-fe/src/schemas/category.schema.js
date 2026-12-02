import { z } from 'zod';

/**
 * Schemat walidacji tworzenia kategorii
 */
export const createCategorySchema = z.object({
  name: z
    .string({ required_error: 'Podaj nazwę kategorii' })
    .trim()
    .min(2, 'Nazwa kategorii musi mieć co najmniej 2 znaki')
    .max(100, 'Nazwa kategorii nie może przekraczać 100 znaków'),
  display_order: z.coerce
    .number({ invalid_type_error: 'Kolejność wyświetlania musi być liczbą' })
    .int('Kolejność wyświetlania musi być liczbą całkowitą')
    .min(0, 'Kolejność wyświetlania musi być większa lub równa 0')
    .default(1),
  image_url: z
    .string()
    .trim()
    .url('Adres URL zdjęcia musi być poprawnym linkiem (http:// lub https://)')
    .or(z.literal(''))
    .optional()
    .nullable(),
  description: z
    .string()
    .trim()
    .max(500, 'Opis nie może przekraczać 500 znaków')
    .optional()
    .nullable(),
  is_active: z.boolean().default(true),
});

export const updateCategorySchema = createCategorySchema;

export const defaultCategoryValues = {
  name: '',
  display_order: 1,
  image_url: '',
  description: '',
  is_active: true,
};
