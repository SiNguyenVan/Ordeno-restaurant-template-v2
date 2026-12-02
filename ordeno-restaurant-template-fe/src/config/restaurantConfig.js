/**
 * Konfiguracja marki i restauracji
 */

export const restaurantConfig = {
  brandName: 'ORDENO FOOD',
  name: 'ORDENO FOOD',
  slogan: 'Zamawiaj szybko — dostawa pod Twoje drzwi w 20 minut',
  hotline: '+48 22 686 80 00',
  email: 'kontakt@ordenofood.pl',
  defaultDeliveryFee: 0,
  freeShipThreshold: 54,
  defaultAddress: 'ul. Marszałkowska 142, 00-061 Warszawa, Polska',
  address: 'ul. Marszałkowska 142, 00-061 Warszawa, Polska',
  estimatedTime: '20 - 30 min',
  operatingHours: '07:00 - 23:30 (Codziennie)',
  openingTime: '07:00',
  closingTime: '23:30',
  isOpen: true,
};

// Backwards compatibility alias
export const deliveryInfo = restaurantConfig;
export const singleRestaurantInfo = restaurantConfig;

export const banners = [
  {
    id: 1,
    title: 'Uczta Chrupiącego Kurczaka — Do -50%',
    subtitle: 'Spróbuj naszych kultowych zestawów z pikantnym kurczakiem już od 28 PLN!',
    cta: 'Zamów teraz',
    badge: 'GORĄCA OFERTA DNIA',
    image: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=1200&q=80',
    bgColor: 'linear-gradient(135deg, #EE4D2D 0%, #FF7A00 100%)',
    tag: 'combo',
  },
  {
    id: 2,
    title: 'Darmowa Dostawa 0 PLN w Całym Mieście',
    subtitle: 'Użyj kodu FREESHIP i skorzystaj z szybkiej, bezkontaktowej dostawy w 20 minut.',
    cta: 'Odbierz kod',
    badge: 'OFERTA SPECJALNA',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1200&q=80',
    bgColor: 'linear-gradient(135deg, #E4002B 0%, #9B001D 100%)',
    tag: 'burger',
  },
  {
    id: 3,
    title: 'Napoje i Herbaty — Promocja 1+1',
    subtitle: 'Orzeźw się schłodzoną herbatą brzoskwiniową z chia i mrożonym kakao Milo.',
    cta: 'Wybierz napoje',
    badge: 'ORZEŹWIENIE',
    image: 'https://images.unsplash.com/photo-1558857563-b371033873b8?auto=format&fit=crop&w=1200&q=80',
    bgColor: 'linear-gradient(135deg, #00B14F 0%, #007534 100%)',
    tag: 'drink',
  },
];

export const spacesList = [
  {
    id: 1,
    title: 'Wielka Sala Bankietowa',
    capacity: 'Pojemność: 200 - 600 Gości',
    description: 'Przestronna sala z wysokim sufitem, nastrojowym oświetleniem i eleganckim wystrojem — idealna na wyjątkowe uroczystości.',
    suitableFor: 'Gale firmowe, zjazdy absolwentów, konferencje, duże przyjęcia rodzinne.',
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 2,
    title: 'Prywatne Sale VIP',
    capacity: 'Pojemność: 10 - 50 Gości / Sala',
    description: 'Eleganckie, wyciszone pomieszczenia z drewnianymi stołami, indywidualną klimatyzacją, ekranem 85" i prywatnym nagłośnieniem.',
    suitableFor: 'Spotkania biznesowe, kameralne przyjęcia rodzinne, urodziny.',
    image: 'https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 3,
    title: 'Ogródek Letni na Świeżym Powietrzu',
    capacity: 'Pojemność: 100 - 300 Gości',
    description: 'Bujna zieleń, przyjemna atmosfera i automatyczne zadaszenie na wypadek deszczu — idealne na wieczorne spotkania.',
    suitableFor: 'Spotkania ze znajomymi, weekendowe obiady, imprezy rodzinne z dziećmi.',
    image: 'https://images.unsplash.com/photo-1543007630-9710e4a00a20?auto=format&fit=crop&w=900&q=80',
  },
];

export const defaultDriver = {
  name: 'Marek Kowalski (Kurier Partnerski)',
  phone: '+48 501 123 456',
  bike: 'Skuter miejski — WA 68888',
  rating: 4.98,
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
  trips: '4 520 zrealizowanych dostaw',
};
