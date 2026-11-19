/**
 * Brand and Restaurant Global Configuration
 */

export const restaurantConfig = {
  brandName: 'ORDENO FOOD',
  name: 'ORDENO FOOD',
  slogan: 'Order Fast - Delivered to Your Doorstep in 20 Minutes',
  hotline: '1900 6868',
  email: 'contact@ordenofood.com',
  defaultDeliveryFee: 0,
  freeShipThreshold: 150000,
  defaultAddress: '128 Xuan Thuy St, Dich Vong Hau, Cau Giay District, Hanoi',
  address: '128 Xuan Thuy St, Dich Vong Hau, Cau Giay District, Hanoi',
  estimatedTime: '20 - 30 mins',
  operatingHours: '07:00 AM - 11:30 PM (Open Daily)',
  openingTime: '07:00 AM',
  closingTime: '11:30 PM',
  isOpen: true,
};

// Backwards compatibility alias
export const deliveryInfo = restaurantConfig;
export const singleRestaurantInfo = restaurantConfig;

export const banners = [
  {
    id: 1,
    title: 'Crispy Chicken Feast - Up to 50% Off',
    subtitle: 'Enjoy iconic KFC & Jollibee-style crispy spicy chicken combos starting at only 69K!',
    cta: 'Order Now',
    badge: "TODAY'S HOT DEAL",
    image: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=1200&q=80',
    bgColor: 'linear-gradient(135deg, #EE4D2D 0%, #FF7A00 100%)',
    tag: 'combo',
  },
  {
    id: 2,
    title: 'Free Delivery 0VND Citywide',
    subtitle: 'Apply code FREESHIP for guaranteed 20-minute contactless doorstep delivery.',
    cta: 'Collect Code',
    badge: 'SHOPEEFOOD EXCLUSIVE',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1200&q=80',
    bgColor: 'linear-gradient(135deg, #E4002B 0%, #9B001D 100%)',
    tag: 'burger',
  },
  {
    id: 3,
    title: 'Bubble Tea & Fresh Drinks Buy 1 Get 1',
    subtitle: 'Beat the heat with premium brown sugar boba milk tea and chilled peach lemongrass tea.',
    cta: 'Choose Drinks',
    badge: 'SUMMER COOLER',
    image: 'https://images.unsplash.com/photo-1558857563-b371033873b8?auto=format&fit=crop&w=1200&q=80',
    bgColor: 'linear-gradient(135deg, #00B14F 0%, #007534 100%)',
    tag: 'drink',
  },
];

export const spacesList = [
  {
    id: 1,
    title: 'Grand Banquet Hall',
    capacity: 'Capacity: 200 - 600 Guests',
    description: 'Expansive high-ceiling architectural hall decorated with heritage lanterns and rustic Kinh Bac brickwork, creating an impressive dining backdrop.',
    suitableFor: 'Corporate galas, alumni reunions, company conferences, grand family banquets.',
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 2,
    title: 'Private Executive VIP Suites',
    capacity: 'Capacity: 10 - 50 Guests / Suite',
    description: 'Elegantly furnished with acoustic isolation, solid wood dining tables, dedicated climate control, 85-inch screens and private audio setup.',
    suitableFor: 'High-level business meetings, private family gatherings, intimate birthdays.',
    image: 'https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 3,
    title: 'Open-Air Eco Garden Courtyard',
    capacity: 'Capacity: 100 - 300 Guests',
    description: 'Lush greenery, natural breeze, automated canopy weather protection, perfect for lively evening outdoor barbecue parties.',
    suitableFor: 'Casual gatherings with friends, weekend dining, family events with kids.',
    image: 'https://images.unsplash.com/photo-1543007630-9710e4a00a20?auto=format&fit=crop&w=900&q=80',
  },
];

export const defaultDriver = {
  name: 'Nguyen Van Hung (Fast Delivery Partner)',
  phone: '0988 123 456',
  bike: 'Honda Wave Alpha - 29-X5 688.88',
  rating: 4.98,
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
  trips: '4,520 successful deliveries',
};
