import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  Typography,
  Box,
  IconButton,
  Button,
  RadioGroup,
  FormControlLabel,
  Radio,
  TextField,
  Divider,
  Chip,
  Skeleton,
} from '@mui/material';
import { X, Star, Plus, Minus, Check, ShoppingBag, UtensilsCrossed } from 'lucide-react';
import { getProductById } from '../services/productService';
import { useCart } from '../context/CartContext';

export default function FoodDetailModal({ open, onClose, food }) {
  const { addToCart, setIsCartOpen } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState('');
  const [added, setAdded] = useState(false);

  // Dữ liệu chi tiết từ Backend
  const [productDetail, setProductDetail] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [selectedOptions, setSelectedOptions] = useState({}); // groupId -> optionId (tất cả là radio)

  // Khi modal mở, gọi getProductById lấy modifiers và combo_items từ Database
  useEffect(() => {
    if (open && food?.id) {
      setLoadingDetail(true);
      setQuantity(1);
      setNote('');
      getProductById(food.id)
        .then((detail) => {
          setProductDetail(detail);
          const initial = {};
          if (Array.isArray(detail?.modifiers)) {
            detail.modifiers.forEach((group) => {
              // Tất cả modifier là radio: chọn option mặc định hoặc option đầu tiên
              const defaultOpt = group.options?.find((o) => o.is_default) || group.options?.[0];
              if (defaultOpt) {
                initial[group.id] = defaultOpt.id;
              }
            });
          }
          setSelectedOptions(initial);
        })
        .catch(() => {})
        .finally(() => {
          setLoadingDetail(false);
        });
    } else {
      setProductDetail(null);
      setSelectedOptions({});
    }
  }, [open, food?.id]);

  if (!food) return null;

  const originalPrice = food.original_price ?? food.originalPrice;
  const image = food.image_url || food.image;
  const discountPercent = food.discountPercent || (originalPrice && originalPrice > food.price ? Math.round(((originalPrice - food.price) / originalPrice) * 100) : null);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('pl-PL', { maximumFractionDigits: 2 }).format(Number(price || 0)) + ' PLN';
  };

  // Tính tiền chênh lệch từ các modifier đã chọn (tất cả là radio)
  let extraPrice = 0;
  const hasBackendModifiers = Array.isArray(productDetail?.modifiers) && productDetail.modifiers.length > 0;

  if (hasBackendModifiers) {
    productDetail.modifiers.forEach((group) => {
      const selectedOptId = selectedOptions[group.id];
      if (selectedOptId) {
        const opt = group.options?.find((o) => o.id === selectedOptId);
        if (opt) extraPrice += Number(opt.price_modifier || 0);
      }
    });
  }

  const singleUnitPrice = food.price + extraPrice;
  const finalPrice = singleUnitPrice * quantity;

  const handleRadioChange = (groupId, optionId) => {
    setSelectedOptions((prev) => ({
      ...prev,
      [groupId]: Number(optionId),
    }));
  };

  const handleAddToCart = () => {
    const optionsSummary = {};
    const modifierOptionIds = [];
    const selectedOptionNames = [];

    if (hasBackendModifiers) {
      productDetail.modifiers.forEach((group) => {
        const selectedOptId = selectedOptions[group.id];
        if (selectedOptId) {
          modifierOptionIds.push(Number(selectedOptId));
          const opt = group.options?.find((o) => o.id === selectedOptId);
          if (opt) {
            optionsSummary[group.name] = opt.name;
            selectedOptionNames.push(opt.name);
          }
        }
      });
    }

    const options = {
      ...optionsSummary,
      modifier_option_ids: modifierOptionIds,
      selectedOptionNames,
      ...(note ? { note } : {}),
    };

    addToCart(
      {
        ...food,
        image,
        originalPrice,
        price: singleUnitPrice,
        modifierOptionIds,
      },
      quantity,
      options,
      note,
      modifierOptionIds
    );

    setAdded(true);
    setTimeout(() => {
      setAdded(false);
      onClose();
      setIsCartOpen(true);
    }, 400);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: { xs: 2, sm: 3 },
          overflow: 'hidden',
          p: 0,
          m: { xs: 1.5, sm: 4 },
          maxHeight: { xs: 'calc(100vh - 24px)', sm: 'calc(100vh - 64px)' },
          display: 'flex',
          flexDirection: 'column',
        },
      }}
    >
      {/* Header Image */}
      <Box sx={{ position: 'relative', height: { xs: 190, sm: 250 }, flexShrink: 0 }}>
        <img
          src={image}
          alt={food.name}
          onError={(e) => {
            e.currentTarget.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80';
          }}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <IconButton
          onClick={onClose}
          sx={{
            position: 'absolute',
            top: 12,
            right: 12,
            bgcolor: 'rgba(0,0,0,0.6)',
            color: '#FFF',
            '&:hover': { bgcolor: 'rgba(0,0,0,0.8)' },
          }}
          size="small"
        >
          <X size={20} />
        </IconButton>

        {discountPercent && (
          <Box
            sx={{
              position: 'absolute',
              bottom: 12,
              left: 16,
              bgcolor: '#EE4D2D',
              color: '#FFF',
              fontWeight: 800,
              fontSize: '0.85rem',
              px: 1.5,
              py: 0.5,
              borderRadius: 2,
            }}
          >
            Oszczędzasz {discountPercent}%
          </Box>
        )}
      </Box>

      <DialogContent sx={{ p: { xs: 2, sm: 3 }, flexGrow: 1, overflowY: 'auto' }}>
        {/* Title & Price */}
        <Typography variant="h5" sx={{ fontWeight: 800, color: '#1F2226', mb: 1, lineHeight: 1.2, fontSize: { xs: '1.25rem', sm: '1.5rem' } }}>
          {food.name}
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: { xs: 1, sm: 2 }, mb: 1.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
            <Typography variant="h5" sx={{ fontWeight: 800, color: '#EE4D2D', fontSize: { xs: '1.25rem', sm: '1.5rem' } }}>
              {formatPrice(singleUnitPrice)}
            </Typography>
            {originalPrice && (
              <Typography variant="body2" sx={{ textDecoration: 'line-through', color: 'text.secondary' }}>
                {formatPrice(originalPrice)}
              </Typography>
            )}
          </Box>

          {food.rating ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: '#FFB800', fontWeight: 800, fontSize: '0.9rem' }}>
              <Star size={16} fill="#FFB800" color="#FFB800" />
              <span>{food.rating}</span>
              {food.soldCount && (
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>({food.soldCount} sprzedanych)</Typography>
              )}
            </Box>
          ) : null}
        </Box>

        <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.6, mb: 2 }}>
          {food.description}
        </Typography>

        {/* Combo items (if available from Backend) */}
        {Array.isArray(productDetail?.combo_items) && productDetail.combo_items.length > 0 && (
          <Box sx={{ mb: 2.5, p: 2, bgcolor: '#FFF9F5', borderRadius: 2.5, border: '1px solid #FFE0D6' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1, color: '#EE4D2D' }}>
              <UtensilsCrossed size={18} />
              <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                Zestaw zawiera:
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
              {productDetail.combo_items.map((item) => (
                <Typography key={item.id} variant="body2" sx={{ color: '#1F2226', fontWeight: 600 }}>
                  • {item.item_name} {item.quantity > 1 ? `(x${item.quantity})` : ''}
                </Typography>
              ))}
            </Box>
          </Box>
        )}

        <Divider sx={{ my: 2 }} />

        {/* Dynamic Modifiers from Backend */}
        {loadingDetail ? (
          <Box sx={{ py: 2 }}>
            <Skeleton variant="text" height={24} width="40%" sx={{ mb: 1 }} />
            <Skeleton variant="rectangular" height={60} sx={{ borderRadius: 2, mb: 2 }} />
            <Skeleton variant="text" height={24} width="40%" sx={{ mb: 1 }} />
            <Skeleton variant="rectangular" height={60} sx={{ borderRadius: 2 }} />
          </Box>
        ) : hasBackendModifiers ? (
          productDetail.modifiers.map((group, index) => {
            const currentSelected = selectedOptions[group.id];

            return (
              <Box key={group.id} sx={{ mb: 2.5 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                    {index + 1}. {group.name}
                  </Typography>
                  <Chip
                    label={group.is_required ? 'Wymagane' : 'Opcjonalne'}
                    size="small"
                    sx={{
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      bgcolor: group.is_required ? '#FFF0EB' : '#F5F6F8',
                      color: group.is_required ? '#EE4D2D' : '#6C757D',
                    }}
                  />
                </Box>

                {group.description && (
                  <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 1 }}>
                    {group.description}
                  </Typography>
                )}

                <RadioGroup
                  value={currentSelected || ''}
                  onChange={(e) => handleRadioChange(group.id, e.target.value)}
                >
                  {group.options?.map((opt) => (
                    <FormControlLabel
                      key={opt.id}
                      value={opt.id}
                      control={<Radio size="small" color="primary" />}
                      sx={{ mr: 0, width: '100%', '& .MuiFormControlLabel-label': { width: '100%' } }}
                      label={
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center', gap: 1 }}>
                          <Typography variant="body2">{opt.name}</Typography>
                          {opt.price_modifier > 0 && (
                            <Typography variant="body2" sx={{ fontWeight: 700, color: '#EE4D2D', ml: { xs: 1.5, sm: 3 }, flexShrink: 0 }}>
                              +{formatPrice(opt.price_modifier)}
                            </Typography>
                          )}
                        </Box>
                      }
                    />
                  ))}
                </RadioGroup>

                {index < productDetail.modifiers.length - 1 && <Divider sx={{ my: 2 }} />}
              </Box>
            );
          })
        ) : null}

        <Divider sx={{ my: 2 }} />

        {/* Special instructions */}
        <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 1 }}>
          Uwagi specjalne
        </Typography>
        <TextField
          fullWidth
          size="small"
          placeholder="Np. mniej lodu, dodatkowy sos, dostawa pod drzwi 302..."
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </DialogContent>

      {/* Footer Actions */}
      <Box
        sx={{
          position: 'sticky',
          bottom: 0,
          zIndex: 2,
          flexShrink: 0,
          p: { xs: 1.5, sm: 2 },
          borderTop: '1px solid #ECEEF1',
          bgcolor: '#FAFBFC',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: { xs: 1.2, sm: 2 },
          flexWrap: { xs: 'wrap', sm: 'nowrap' },
        }}
      >
        {/* Quantity Stepper */}
        <Box sx={{ display: 'flex', alignItems: 'center', border: '1px solid #D1D5DB', borderRadius: 2, bgcolor: '#FFF', flexShrink: 0 }}>
          <IconButton
            size="small"
            onClick={() => setQuantity(Math.max(1, quantity - 1))}
            sx={{ p: 0.8 }}
          >
            <Minus size={16} />
          </IconButton>
          <Typography variant="subtitle2" sx={{ fontWeight: 800, px: 1.5, minWidth: 24, textAlign: 'center' }}>
            {quantity}
          </Typography>
          <IconButton
            size="small"
            onClick={() => setQuantity(quantity + 1)}
            sx={{ p: 0.8 }}
          >
            <Plus size={16} />
          </IconButton>
        </Box>

        {/* Add to Cart CTA */}
        <Button
          variant="contained"
          color="primary"
          onClick={handleAddToCart}
          startIcon={added ? <Check size={18} /> : <ShoppingBag size={18} />}
          sx={{
            flexGrow: { xs: 1, sm: 0 },
            px: { xs: 2, sm: 3 },
            py: { xs: 1.1, sm: 1.2 },
            fontWeight: 800,
            fontSize: { xs: '0.85rem', sm: '0.95rem' },
            bgcolor: added ? '#00B14F' : '#EE4D2D',
            '&:hover': { bgcolor: added ? '#00B14F' : '#D73211' },
          }}
        >
          {added ? 'Dodano do koszyka!' : `Dodaj do koszyka • ${formatPrice(finalPrice)}`}
        </Button>
      </Box>
    </Dialog>
  );
}
