import {
  Utensils,
  Flame,
  Sandwich,
  Soup,
  Cookie,
  CupSoda,
  IceCream,
} from 'lucide-react';

export default function CategoryIcon({ name, size = 22, color = 'currentColor' }) {
  switch (name) {
    case 'Flame':
      return <Flame size={size} color={color} />;
    case 'Sandwich':
      return <Sandwich size={size} color={color} />;
    case 'Soup':
      return <Soup size={size} color={color} />;
    case 'Cookie':
      return <Cookie size={size} color={color} />;
    case 'CupSoda':
      return <CupSoda size={size} color={color} />;
    case 'IceCream':
      return <IceCream size={size} color={color} />;
    case 'Utensils':
    default:
      return <Utensils size={size} color={color} />;
  }
}
