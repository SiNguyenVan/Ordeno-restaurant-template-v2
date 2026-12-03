import { useState } from 'react';
import { Card, CardMedia, CardContent, Typography, Box, Chip, Button } from '@mui/material';
import { Star, Clock, Plus, Flame } from 'lucide-react';
import FoodDetailModal from './FoodDetailModal';

export default function FoodCard({ food }) {
  const [detailOpen, setDetailOpen] = useState(false);

  const originalPrice = food.original_price ?? food.originalPrice;
  const image = food.image_url || food.image;
  const prepTime = food.prep_time_minutes ? `${food.prep_time_minutes} min` : (food.prepTime || '');
  const discountPercent = food.discountPercent || (originalPrice && originalPrice > food.price ? Math.round(((originalPrice - food.price) / originalPrice) * 100) : null);
  const badge = food.badge || (food.is_featured ? 'Polecane' : (food.is_combo ? 'Zestaw' : null));

  const formatPrice = (price) => {
    return new Intl.NumberFormat('pl-PL', { maximumFractionDigits: 2 }).format(Number(price || 0)) + ' PLN';
  };

  const handleOpenDetail = (e) => {
    e.stopPropagation();
    setDetailOpen(true);
  };

  return (
    <>
      <Card
        onClick={() => setDetailOpen(true)}
        sx={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          cursor: 'pointer',
          borderRadius: 3,
          bgcolor: '#FFFFFF',
          border: '1px solid #ECEEF1',
          position: 'relative',
          overflow: 'hidden',
          transition: 'all 0.25s ease',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
            borderColor: '#EE4D2D',
          },
        }}
      >
        {/* Discount Tag */}
        {discountPercent && (
          <Box
            sx={{
              position: 'absolute',
              top: 10,
              left: 10,
              zIndex: 2,
              bgcolor: '#EE4D2D',
              color: '#FFFFFF',
              fontWeight: 800,
              fontSize: '0.75rem',
              px: 1,
              py: 0.3,
              borderRadius: 1.5,
              boxShadow: '0 2px 6px rgba(238, 77, 45, 0.4)',
            }}
          >
            -{discountPercent}%
          </Box>
        )}

        {/* Badge (Best Seller / Hot Deal) */}
        {badge && (
          <Box
            sx={{
              position: 'absolute',
              top: 10,
              right: 10,
              zIndex: 2,
            }}
          >
            <Chip
              icon={<Flame size={13} color="#FFF" />}
              label={badge}
              size="small"
              sx={{
                bgcolor: '#FFB800',
                color: '#1F2226',
                fontWeight: 800,
                fontSize: '0.7rem',
                height: 22,
                boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
              }}
            />
          </Box>
        )}

        {/* Image */}
        <Box sx={{ position: 'relative', height: { xs: 170, sm: 185 }, overflow: 'hidden' }}>
          <CardMedia
            component="img"
            image={image}
            alt={food.name}
            onError={(e) => {
              e.currentTarget.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80';
            }}
            sx={{
              height: '100%',
              width: '100%',
              objectFit: 'cover',
              transition: 'transform 0.4s ease',
              '&:hover': {
                transform: 'scale(1.06)',
              },
            }}
          />
          {/* Prep time badge */}
          <Box
            sx={{
              position: 'absolute',
              bottom: 8,
              left: 8,
              bgcolor: 'rgba(0, 0, 0, 0.7)',
              color: '#FFF',
              px: 1,
              py: 0.3,
              borderRadius: 1,
              display: 'flex',
              alignItems: 'center',
              gap: 0.5,
              fontSize: '0.72rem',
              fontWeight: 600,
            }}
          >
            <Clock size={12} color="#FFB800" />
            {prepTime}
          </Box>
        </Box>

        {/* Content */}
        <CardContent sx={{ p: { xs: 1.5, sm: 2 }, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
          {/* Title */}
          <Typography
            variant="subtitle1"
            sx={{
              fontWeight: 700,
              color: '#1F2226',
              lineHeight: 1.3,
              mb: 0.6,
              minHeight: 42,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {food.name}
          </Typography>

          {/* Ratings & Sold */}
          {(food.rating || food.soldCount) && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5, fontSize: '0.78rem' }}>
              {food.rating && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3, color: '#FFB800', fontWeight: 800 }}>
                  <Star size={14} fill="#FFB800" color="#FFB800" />
                  <span>{food.rating}</span>
                </Box>
              )}
              {food.rating && food.soldCount && <span style={{ color: '#ccc' }}>•</span>}
              {food.soldCount && (
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  Sprzedano {food.soldCount}
                </Typography>
              )}
            </Box>
          )}

          {/* Description */}
          <Typography
            variant="body2"
            sx={{
              color: 'text.secondary',
              fontSize: '0.8rem',
              lineHeight: 1.4,
              mb: 2,
              flexGrow: 1,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {food.description}
          </Typography>

          {/* Pricing & Add Button */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 1,
              pt: 1.5,
              borderTop: '1px dashed #ECEEF1',
              mt: 'auto',
            }}
          >
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="h6" sx={{ fontWeight: 800, color: '#EE4D2D', fontSize: { xs: '1.05rem', sm: '1.15rem' }, lineHeight: 1.1, whiteSpace: 'nowrap' }}>
                {formatPrice(food.price)}
              </Typography>
              {originalPrice && (
                <Typography variant="caption" sx={{ textDecoration: 'line-through', color: 'text.secondary', fontSize: '0.75rem', display: 'block' }}>
                  {formatPrice(originalPrice)}
                </Typography>
              )}
            </Box>

            <Button
              variant="contained"
              size="small"
              onClick={handleOpenDetail}
              startIcon={<Plus size={15} />}
              sx={{
                borderRadius: 2,
                px: { xs: 1.4, sm: 1.8 },
                py: 0.7,
                fontWeight: 700,
                fontSize: '0.8rem',
                whiteSpace: 'nowrap',
                flexShrink: 0,
                bgcolor: '#EE4D2D',
                '&:hover': { bgcolor: '#D73211' },
              }}
            >
              Dodaj
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* Detail Dialog */}
      <FoodDetailModal
        open={detailOpen}
        onClose={() => setDetailOpen(false)}
        food={food}
      />
    </>
  );
}
