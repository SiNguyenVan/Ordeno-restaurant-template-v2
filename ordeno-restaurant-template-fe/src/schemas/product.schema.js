import { z } from 'zod';

export const createProductSchema = z.object({
  name: z
    .string({ required_error: 'Podaj nazwę dania' })
    .trim()
    .min(2, 'Nazwa dania musi mieć co najmniej 2 znaki')
    .max(150, 'Nazwa dania nie może przekraczać 150 znaków'),
  category_id: z.coerce
    .number({
      required_error: 'Wybierz kategorię',
      invalid_type_error: 'Wybierz poprawną kategorię',
    })
    .int('ID kategorii musi być liczbą całkowitą')
    .positive('Wybierz poprawną kategorię'),
  price: z.coerce
    .number({
      required_error: 'Podaj cenę sprzedaży',
      invalid_type_error: 'Cena musi być liczbą',
    })
    .min(0, 'Cena musi być większa lub równa 0'),
  original_price: z.coerce
    .number({ invalid_type_error: 'Cena bazowa musi być liczbą' })
    .min(0, 'Cena bazowa musi być większa lub równa 0')
    .optional()
    .nullable()
    .or(z.literal('')),
  prep_time_minutes: z.coerce
    .number({ invalid_type_error: 'Czas przygotowania musi być liczbą' })
    .int('Czas przygotowania musi być liczbą całkowitą')
    .min(1, 'Czas przygotowania to minimum 1 minuta')
    .default(15),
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
    .max(1000, 'Opis nie może przekraczać 1000 znaków')
    .optional()
    .nullable(),
  is_featured: z.boolean().default(false),
  is_combo: z.boolean().default(false),
  is_available: z.boolean().default(true),
});

export const updateProductSchema = createProductSchema;

export const defaultProductValues = {
  name: '',
  category_id: 1,
  price: 25,
  original_price: 30,
  prep_time_minutes: 15,
  image_url: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=600&q=80',
  description: 'Autorskie danie przygotowywane ze świeżych składników według receptury szefa kuchni.',
  is_featured: false,
  is_combo: false,
  is_available: true,
};
