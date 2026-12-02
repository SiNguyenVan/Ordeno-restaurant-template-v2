import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  Typography,
  Box,
  IconButton,
  Button,
  Chip,
  Grid,
} from '@mui/material';
import { X, Flame, Clock, Users, Plus, Minus, Check } from 'lucide-react';

export default function DishDetailModal({ open, onClose, dish, onAddToCart }) {
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  if (!dish) return null;

  const formatPrice = (price) => {
    return new Intl.NumberFormat('pl-PL', { maximumFractionDigits: 2 }).format(Number(price || 0)) + ' PLN';
  };

  const handleAdd = () => {
    if (onAddToCart) {
      for (let i = 0; i < quantity; i++) {
        onAddToCart(dish);
      }
    }
    setAdded(true);
    setTimeout(() => {
      setAdded(false);
      onClose();
    }, 800);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          overflow: 'hidden',
          p: 0,
        },
      }}
    >
      <Box sx={{ position: 'relative', height: 260 }}>
        <img
          src={dish.image}
          alt={dish.name}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <IconButton
          onClick={onClose}
          sx={{
            position: 'absolute',
            top: 12,
            right: 12,
            bgcolor: 'rgba(0,0,0,0.5)',
            color: '#fff',
            '&:hover': { bgcolor: 'rgba(0,0,0,0.7)' },
          }}
          size="small"
        >
          <X size={20} />
        </IconButton>

        {dish.badge && (
          <Box sx={{ position: 'absolute', bottom: 12, left: 16 }}>
            <Chip
              icon={<Flame size={14} color="#fff" />}
              label={dish.badge}
              size="small"
              sx={{
                bgcolor: '#8B1D1D',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '0.75rem',
                boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
              }}
            />
          </Box>
        )}
      </Box>

      <DialogContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
          <Typography variant="h5" sx={{ fontWeight: 800, color: '#1B1614', lineHeight: 1.2 }}>
            {dish.name}
          </Typography>
        </Box>

        <Typography variant="h6" sx={{ fontWeight: 800, color: '#8B1D1D', mb: 2 }}>
          {formatPrice(dish.price)}{' '}
          <span style={{ fontSize: '0.9rem', color: '#6E645F', fontWeight: 500 }}>/{dish.unit}</span>
        </Typography>

        <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.7, mb: 3 }}>
          {dish.description}
        </Typography>

        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid size={{ xs: 6 }}>
            <Box sx={{ bgcolor: '#FBF9F5', p: 1.5, borderRadius: 2, border: '1px solid #E8DFD5', display: 'flex', alignItems: 'center', gap: 1 }}>
              <Clock size={18} color="#C89116" />
              <Box>
                <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>Czas przygotowania</Typography>
                <Typography variant="caption" sx={{ fontWeight: 700 }}>10 - 15 minut</Typography>
              </Box>
            </Box>
          </Grid>
          <Grid size={{ xs: 6 }}>
            <Box sx={{ bgcolor: '#FBF9F5', p: 1.5, borderRadius: 2, border: '1px solid #E8DFD5', display: 'flex', alignItems: 'center', gap: 1 }}>
              <Users size={18} color="#C89116" />
              <Box>
                <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>Porcja</Typography>
                <Typography variant="caption" sx={{ fontWeight: 700 }}>Dla 2 - 4 osób</Typography>
              </Box>
            </Box>
          </Grid>
        </Grid>

        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pt: 2, borderTop: '1px solid #E8DFD5' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <IconButton
              size="small"
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              sx={{ border: '1px solid #ccc' }}
            >
              <Minus size={16} />
            </IconButton>
            <Typography variant="body1" sx={{ fontWeight: 700, minWidth: 20, textAlign: 'center' }}>
              {quantity}
            </Typography>
            <IconButton
              size="small"
              onClick={() => setQuantity(quantity + 1)}
              sx={{ border: '1px solid #ccc' }}
            >
              <Plus size={16} />
            </IconButton>
          </Box>

          <Button
            variant="contained"
            color="primary"
            onClick={handleAdd}
            startIcon={added ? <Check size={18} /> : <Plus size={18} />}
            sx={{
              px: 3,
              py: 1.2,
              fontWeight: 700,
              bgcolor: added ? '#2e7d32' : '#8B1D1D',
              '&:hover': { bgcolor: added ? '#2e7d32' : '#701515' },
            }}
          >
            {added ? 'Dodano do zamówienia' : `Dodaj do zamówienia (${formatPrice(dish.price * quantity)})`}
          </Button>
        </Box>
      </DialogContent>
    </Dialog>
  );
}
