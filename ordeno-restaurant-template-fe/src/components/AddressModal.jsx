import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  Typography,
  Box,
  TextField,
  Button,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import { X, MapPin, Home, Briefcase, Navigation } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';

const popularAddresses = [
  { label: 'Home Address (Default)', address: '128 Xuan Thuy St, Dich Vong Hau, Cau Giay, Hanoi', icon: <Home size={18} /> },
  { label: 'Corporate Office', address: 'Keangnam Landmark 72, Pham Hung St, Nam Tu Liem, Hanoi', icon: <Briefcase size={18} /> },
  { label: 'University Apartment', address: '19 Le Thanh Nghi St, Bach Khoa, Hai Ba Trung, Hanoi', icon: <MapPin size={18} /> },
  { label: 'Ba Dinh Branch Area', address: '88 Kim Ma St, Ngoc Khanh, Ba Dinh, Hanoi', icon: <MapPin size={18} /> },
];

export default function AddressModal() {
  const { isAddressModalOpen, setIsAddressModalOpen, deliveryAddress, setDeliveryAddress } = useCart();
  const { settings } = useSettings();
  const [inputAddress, setInputAddress] = useState('');

  const handleSave = () => {
    if (inputAddress.trim()) {
      setDeliveryAddress(inputAddress.trim());
      setIsAddressModalOpen(false);
      setInputAddress('');
    }
  };

  const handleSelectPreset = (addr) => {
    setDeliveryAddress(addr);
    setIsAddressModalOpen(false);
  };

  return (
    <Dialog
      open={isAddressModalOpen}
      onClose={() => setIsAddressModalOpen(false)}
      maxWidth="sm"
      fullWidth
      PaperProps={{ sx: { borderRadius: 3, p: 1 } }}
    >
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <MapPin size={22} color="#EE4D2D" />
          <Typography variant="h6" sx={{ fontWeight: 800 }}>
            Select Delivery Address
          </Typography>
        </Box>
        <IconButton size="small" onClick={() => setIsAddressModalOpen(false)}>
          <X size={20} />
        </IconButton>
      </DialogTitle>

      <DialogContent>
        <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
          Dispatched from <strong>{settings?.address}</strong> to deliver fresh, piping-hot meals within <strong>{settings?.estimated_time}</strong>.
        </Typography>

        <Box sx={{ display: 'flex', gap: 1, mb: 3 }}>
          <TextField
            fullWidth
            size="small"
            placeholder="Enter street, building, ward, district..."
            value={inputAddress}
            onChange={(e) => setInputAddress(e.target.value)}
          />
          <Button variant="contained" color="primary" onClick={handleSave} sx={{ flexShrink: 0 }}>
            Save Address
          </Button>
        </Box>

        <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase', mb: 1, display: 'block' }}>
          Suggested Locations
        </Typography>

        <List disablePadding>
          {popularAddresses.map((item, idx) => {
            const isSelected = deliveryAddress === item.address;
            return (
              <ListItemButton
                key={idx}
                onClick={() => handleSelectPreset(item.address)}
                sx={{
                  borderRadius: 2,
                  mb: 1,
                  border: isSelected ? '1.5px solid #EE4D2D' : '1px solid #ECEEF1',
                  bgcolor: isSelected ? '#FFF5F2' : '#FFF',
                }}
              >
                <ListItemIcon sx={{ minWidth: 36, color: isSelected ? '#EE4D2D' : '#6C757D' }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={<Typography variant="subtitle2" sx={{ fontWeight: 700, color: isSelected ? '#EE4D2D' : '#1F2226' }}>{item.label}</Typography>}
                  secondary={<Typography variant="caption" sx={{ color: 'text.secondary' }}>{item.address}</Typography>}
                />
                {isSelected && (
                  <Typography variant="caption" sx={{ color: '#EE4D2D', fontWeight: 800, flexShrink: 0 }}>
                    Selected
                  </Typography>
                )}
              </ListItemButton>
            );
          })}
        </List>

        <Box sx={{ mt: 2, p: 1.5, bgcolor: '#F5F6F8', borderRadius: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
          <Navigation size={18} color="#00B14F" />
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            Smart GPS routing automatically dispatches from the nearest branch to minimize wait time.
          </Typography>
        </Box>
      </DialogContent>
    </Dialog>
  );
}
