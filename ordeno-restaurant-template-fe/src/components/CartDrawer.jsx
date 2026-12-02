import { useNavigate } from 'react-router-dom';
import {
  Drawer,
  Box,
  Typography,
  IconButton,
  Button,
  Divider,
  List,
  ListItem,
  Chip,
  Alert,
  LinearProgress,
} from '@mui/material';
import {
  X,
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  MapPin,
  Bike,
  Sparkles,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';

export default function CartDrawer() {
  const navigate = useNavigate();
  const { settings } = useSettings();
  const {
    cart,
    removeFromCart,
    updateQuantity,
    cartCount,
    cartSubtotal,
    deliveryFee,
    cartTotal,
    effectiveFreeShipThreshold,
    isCartOpen,
    setIsCartOpen,
    deliveryAddress,
    setIsAddressModalOpen,
    deliveryMode,
    setDeliveryMode,
    cartWarnings,
  } = useCart();

  const formatPrice = (price) => {
    return new Intl.NumberFormat('pl-PL', { maximumFractionDigits: 2 }).format(Number(price || 0)) + ' PLN';
  };

  const handleProceedCheckout = () => {
    setIsCartOpen(false);
    navigate('/checkout');
  };

  const freeShipThreshold = effectiveFreeShipThreshold;
  const progressPercent = Math.min(100, Math.round((cartSubtotal / freeShipThreshold) * 100));
  const remainingForFreeShip = Math.max(0, freeShipThreshold - cartSubtotal);

  return (
    <Drawer
      anchor="right"
      open={isCartOpen}
      onClose={() => setIsCartOpen(false)}
      PaperProps={{
        sx: {
          width: { xs: '100%', sm: 440 },
          display: 'flex',
          flexDirection: 'column',
          bgcolor: '#FFFFFF',
        },
      }}
    >
      {/* Header */}
      <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #ECEEF1' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <ShoppingBag size={22} color="#EE4D2D" />
          <Typography variant="h6" sx={{ fontWeight: 800 }}>
            Twój koszyk ({cartCount})
          </Typography>
        </Box>
        <IconButton size="small" onClick={() => setIsCartOpen(false)}>
          <X size={20} />
        </IconButton>
      </Box>

      {/* Cart Warnings from Recalculate API */}
      {cartWarnings && cartWarnings.length > 0 && (
        <Box sx={{ px: 2, pt: 1.5 }}>
          <Alert severity="warning" sx={{ fontSize: '0.8rem', py: 0.5 }}>
            {cartWarnings.map((warn, index) => (
              <Box key={index}>{warn}</Box>
            ))}
          </Alert>
        </Box>
      )}

      {/* Delivery Mode & Address Info */}
      <Box sx={{ p: 2, bgcolor: '#FFF5F2', borderBottom: '1px solid #FFE0D6' }}>
        {/* Delivery / Pickup switch */}
        <Box sx={{ display: 'flex', bgcolor: '#FFE5DC', p: 0.5, borderRadius: 2, mb: 1.5 }}>
          <Button
            size="small"
            fullWidth
            onClick={() => setDeliveryMode('delivery')}
            sx={{
              bgcolor: deliveryMode === 'delivery' ? '#EE4D2D' : 'transparent',
              color: deliveryMode === 'delivery' ? '#FFF' : '#6C757D',
              fontWeight: 700,
              fontSize: '0.8rem',
              py: 0.6,
              '&:hover': { bgcolor: deliveryMode === 'delivery' ? '#D73211' : 'transparent' },
            }}
          >
            <Bike size={15} style={{ marginRight: 6 }} /> Dostawa pod drzwi{settings?.estimated_time ? ` (${settings.estimated_time})` : ''}
          </Button>
          <Button
            size="small"
            fullWidth
            onClick={() => setDeliveryMode('pickup')}
            sx={{
              bgcolor: deliveryMode === 'pickup' ? '#EE4D2D' : 'transparent',
              color: deliveryMode === 'pickup' ? '#FFF' : '#6C757D',
              fontWeight: 700,
              fontSize: '0.8rem',
              py: 0.6,
              '&:hover': { bgcolor: deliveryMode === 'pickup' ? '#D73211' : 'transparent' },
            }}
          >
            Odbiór w lokalu (Gratis)
          </Button>
        </Box>

        {deliveryMode === 'delivery' && (
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1 }}>
            <Box sx={{ display: 'flex', gap: 0.8, alignItems: 'flex-start' }}>
              <MapPin size={16} color="#EE4D2D" style={{ marginTop: 2, flexShrink: 0 }} />
              <Typography variant="caption" sx={{ color: '#1F2226', fontWeight: 600, lineHeight: 1.4 }}>
                {deliveryAddress}
              </Typography>
            </Box>
            <Button
              size="small"
              onClick={() => setIsAddressModalOpen(true)}
              sx={{ color: '#EE4D2D', fontWeight: 700, fontSize: '0.75rem', p: 0, minWidth: 'auto', flexShrink: 0 }}
            >
              Zmień
            </Button>
          </Box>
        )}

        {deliveryMode === 'pickup' && (
          <Box sx={{ display: 'flex', gap: 0.8, alignItems: 'flex-start', bgcolor: '#FAFAFA', p: 1, borderRadius: 1.5 }}>
            <MapPin size={16} color="#EE4D2D" style={{ marginTop: 2, flexShrink: 0 }} />
            <Box>
              <Typography variant="caption" sx={{ color: '#1F2226', fontWeight: 700, display: 'block' }}>
                Odbiór osobisty: {settings?.restaurant_name}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary', lineHeight: 1.3 }}>
                {settings?.address}
              </Typography>
            </Box>
          </Box>
        )}
      </Box>

      {/* Free ship progress bar */}
      {deliveryMode === 'delivery' && freeShipThreshold > 0 && (
        <Box sx={{ px: 2, py: 1.5, bgcolor: '#FAFBFC', borderBottom: '1px solid #ECEEF1' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.8 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Sparkles size={14} color={progressPercent >= 100 ? '#00B14F' : '#EE4D2D'} />
              <Typography variant="caption" sx={{ fontWeight: 700, color: progressPercent >= 100 ? '#00B14F' : '#EE4D2D' }}>
                {progressPercent >= 100
                  ? 'Odblokowano darmową dostawę (0 PLN)!'
                  : `Dodaj jeszcze ${formatPrice(remainingForFreeShip)}, aby otrzymać darmową dostawę`}
              </Typography>
            </Box>
            <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary' }}>
              {progressPercent}%
            </Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={progressPercent}
            sx={{
              height: 6,
              borderRadius: 3,
              bgcolor: '#ECEEF1',
              '& .MuiLinearProgress-bar': {
                bgcolor: progressPercent >= 100 ? '#00B14F' : '#EE4D2D',
              },
            }}
          />
        </Box>
      )}

      {/* Cart Items List */}
      <Box sx={{ flexGrow: 1, overflowY: 'auto', p: 2 }}>
        {cart.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <Box sx={{ width: 80, height: 80, borderRadius: '50%', bgcolor: '#FFF5F2', display: 'flex', alignItems: 'center', justifyContent: 'center', mx: 'auto', mb: 2 }}>
              <ShoppingBag size={40} color="#EE4D2D" />
            </Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 0.5 }}>
              Twój koszyk jest pusty
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
              Odkryj naszego chrupiącego kurczaka, burgery i herbaty bąbelkowe, aby rozpocząć zamówienie!
            </Typography>
            <Button
              variant="contained"
              color="primary"
              onClick={() => {
                setIsCartOpen(false);
                navigate('/thuc-don');
              }}
            >
              Przeglądaj menu
            </Button>
          </Box>
        ) : (
          <List disablePadding>
            {cart.map((item) => {
              const itemKey = item.cartItemId || item.id;
              return (
                <ListItem
                  key={itemKey}
                  disablePadding
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                    py: 1.5,
                    borderBottom: '1px solid #ECEEF1',
                  }}
                >
                  {/* Thumb */}
                  <Box
                    component="img"
                    src={item.image || item.image_url || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200&auto=format&fit=crop&q=80'}
                    alt={item.name || `Produkt #${item.id}`}
                    sx={{ width: 68, height: 68, borderRadius: 2, objectFit: 'cover', flexShrink: 0 }}
                  />

                  {/* Info */}
                  <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 0.3, flexWrap: 'wrap' }}>
                      <Typography
                        variant="subtitle2"
                        sx={{
                          fontWeight: 700,
                          lineHeight: 1.3,
                          textDecoration: item.is_invalid || item.is_available === false ? 'line-through' : 'none',
                          color: item.is_invalid || item.is_available === false ? 'text.secondary' : 'text.primary',
                        }}
                        noWrap
                      >
                        {item.name || `Produkt #${item.id}`}
                      </Typography>
                      {(item.is_invalid || item.is_available === false) && (
                        <Chip
                          label="Niedostępny"
                          size="small"
                          color="error"
                          sx={{ height: 18, fontSize: '0.65rem', fontWeight: 800 }}
                        />
                      )}
                    </Box>

                    {/* Options / Modifiers Display */}
                    {(() => {
                      const optionLabels = [];
                      if (Array.isArray(item.options?.selectedOptionNames)) {
                        optionLabels.push(...item.options.selectedOptionNames);
                      } else if (Array.isArray(item.applied_modifiers)) {
                        optionLabels.push(...item.applied_modifiers.map((m) => m.name));
                      } else if (item.options && typeof item.options === 'object') {
                        Object.entries(item.options).forEach(([k, v]) => {
                          if (k !== 'modifier_option_ids' && k !== 'modifierOptionIds' && k !== 'note' && typeof v === 'string') {
                            optionLabels.push(v);
                          }
                        });
                      }

                      if (optionLabels.length === 0) return null;

                      return (
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 0.5 }}>
                          {optionLabels.map((optName, idx) => (
                            <Chip
                              key={idx}
                              label={optName}
                              size="small"
                              variant="outlined"
                              sx={{
                                height: 19,
                                fontSize: '0.67rem',
                                color: '#4B5563',
                                borderColor: '#E5E7EB',
                                bgcolor: '#F9FAFB',
                              }}
                            />
                          ))}
                        </Box>
                      );
                    })()}

                    {/* Special instruction/note */}
                    {(item.note || item.options?.note) && (
                      <Typography
                        variant="caption"
                        sx={{
                          color: 'text.secondary',
                          fontStyle: 'italic',
                          display: 'block',
                          fontSize: '0.72rem',
                          mb: 0.5,
                        }}
                      >
                        Uwagi: {item.note || item.options?.note}
                      </Typography>
                    )}

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.8 }}>
                      <Typography
                        variant="subtitle2"
                        sx={{
                          fontWeight: 800,
                          color: item.is_invalid || item.is_available === false ? '#DC2626' : '#EE4D2D',
                        }}
                      >
                        {item.is_invalid || item.is_available === false
                          ? formatPrice(0)
                          : item.price !== undefined
                            ? formatPrice(item.price)
                            : '...'}
                      </Typography>
                      {(item.originalPrice || item.original_price) && (
                        <Typography variant="caption" sx={{ textDecoration: 'line-through', color: 'text.secondary' }}>
                          {formatPrice(item.originalPrice || item.original_price)}
                        </Typography>
                      )}
                    </Box>

                    {/* Quantity Stepper */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          border: '1px solid #ECEEF1',
                          borderRadius: 1.5,
                          bgcolor: '#FAFBFC',
                        }}
                      >
                        <IconButton
                          size="small"
                          onClick={() => updateQuantity(itemKey, -1)}
                          sx={{ p: 0.4 }}
                        >
                          <Minus size={14} />
                        </IconButton>
                        <Typography variant="caption" sx={{ fontWeight: 800, px: 1, minWidth: 20, textAlign: 'center' }}>
                          {item.quantity}
                        </Typography>
                        <IconButton
                          size="small"
                          onClick={() => updateQuantity(itemKey, 1)}
                          sx={{ p: 0.4 }}
                        >
                          <Plus size={14} />
                        </IconButton>
                      </Box>

                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => removeFromCart(itemKey)}
                        sx={{ p: 0.4, ml: 'auto' }}
                      >
                        <Trash2 size={16} />
                      </IconButton>
                    </Box>
                  </Box>
                </ListItem>
              );
            })}
          </List>
        )}
      </Box>

      {/* Footer / Summary & Checkout */}
      {cart.length > 0 && (
        <Box sx={{ p: 2, borderTop: '2px solid #ECEEF1', bgcolor: '#FFFFFF' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.8 }}>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>Suma częściowa ({cartCount} szt.):</Typography>
            <Typography variant="body2" sx={{ fontWeight: 700 }}>{formatPrice(cartSubtotal)}</Typography>
          </Box>

          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.8 }}>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>Koszt dostawy:</Typography>
            <Typography variant="body2" sx={{ fontWeight: 700, color: deliveryFee === 0 ? '#00B14F' : '#1F2226' }}>
              {deliveryFee === 0 ? 'Gratis (0,00 PLN)' : formatPrice(deliveryFee)}
            </Typography>
          </Box>

          <Divider sx={{ my: 1.2 }} />

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', mb: 2 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>Razem do zapłaty:</Typography>
            <Typography variant="h5" sx={{ fontWeight: 800, color: '#EE4D2D' }}>
              {formatPrice(cartTotal)}
            </Typography>
          </Box>

          <Button
            variant="contained"
            color="primary"
            fullWidth
            size="large"
            onClick={handleProceedCheckout}
            endIcon={<ArrowRight size={20} />}
            sx={{
              py: 1.4,
              fontSize: '1.05rem',
              fontWeight: 800,
              bgcolor: '#EE4D2D',
              boxShadow: '0 4px 16px rgba(238, 77, 45, 0.4)',
              '&:hover': { bgcolor: '#D73211' },
            }}
          >
            Zamów teraz • {formatPrice(cartTotal)}
          </Button>
        </Box>
      )}
    </Drawer>
  );
}
