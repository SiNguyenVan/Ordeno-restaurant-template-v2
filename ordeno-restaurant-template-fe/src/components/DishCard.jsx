import { Card, CardMedia, CardContent, Typography, Box, Chip, Button } from '@mui/material';
import { Flame } from 'lucide-react';

export default function DishCard({ dish, onOrder }) {
  const formatPrice = (price) => {
    return new Intl.NumberFormat('pl-PL', { maximumFractionDigits: 2 }).format(Number(price || 0)) + ' PLN';
  };

  return (
    <Card
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        borderRadius: 3,
        bgcolor: '#FFFFFF',
      }}
    >
      {/* Badge if available */}
      {dish.badge && (
        <Box
          sx={{
            position: 'absolute',
            top: 12,
            left: 12,
            zIndex: 2,
          }}
        >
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

      {/* Dish Image */}
      <Box sx={{ position: 'relative', overflow: 'hidden', height: 210 }}>
        <CardMedia
          component="img"
          image={dish.image}
          alt={dish.name}
          sx={{
            height: '100%',
            width: '100%',
            objectFit: 'cover',
            transition: 'transform 0.5s ease',
            '&:hover': {
              transform: 'scale(1.08)',
            },
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: '40%',
            background: 'linear-gradient(to top, rgba(0,0,0,0.6), transparent)',
          }}
        />
      </Box>

      {/* Content */}
      <CardContent sx={{ flexGrow: 1, p: 2.2, display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', mb: 1 }}>
          <Typography
            variant="h6"
            sx={{
              fontWeight: 700,
              fontSize: '1.05rem',
              color: '#1B1614',
              lineHeight: 1.3,
            }}
          >
            {dish.name}
          </Typography>
        </Box>

        <Typography
          variant="body2"
          sx={{
            color: 'text.secondary',
            fontSize: '0.85rem',
            lineHeight: 1.5,
            mb: 2,
            flexGrow: 1,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {dish.description}
        </Typography>

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            pt: 1.5,
            borderTop: '1px dashed #E8DFD5',
          }}
        >
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 800, color: '#8B1D1D', fontSize: '1.1rem' }}>
              {formatPrice(dish.price)}
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              /{dish.unit}
            </Typography>
          </Box>

          <Button
            variant="outlined"
            size="small"
            color="primary"
            onClick={() => onOrder && onOrder(dish)}
            sx={{
              borderRadius: 2,
              borderColor: '#8B1D1D',
              fontWeight: 600,
              fontSize: '0.8rem',
              '&:hover': {
                bgcolor: '#8B1D1D',
                color: '#fff',
              },
            }}
          >
            Wybierz
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
}
