import { useState, useMemo } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Container,
  Box,
  Typography,
  Button,
  IconButton,
  TextField,
  InputAdornment,
  Badge,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Divider,
} from '@mui/material';
import {
  Menu as MenuIcon,
  X,
  MapPin,
  Search,
  ShoppingBag,
  Bike,
  Clock,
  PhoneCall,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';

const navLinks = [
  { title: 'Home', path: '/' },
  { title: 'Menu', path: '/thuc-don' },
  { title: 'Vouchers & Deals', path: '/khuyen-mai' },
];

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { settings } = useSettings();
  const brandName = settings?.restaurant_name;
  const slogan = settings?.slogan;
  const hotline = settings?.hotline;
  const operatingHours = settings?.operating_hours;

  const { brandMain, brandHighlight } = useMemo(() => {
    const raw = (brandName || '').trim();
    if (!raw) return { brandMain: '', brandHighlight: '' };
    const words = raw.split(/\s+/);
    if (words.length === 1) {
      return { brandMain: words[0], brandHighlight: '' };
    }
    const last = words.pop();
    return {
      brandMain: words.join(' '),
      brandHighlight: last,
    };
  }, [brandName]);

  const {
    cartCount,
    cartTotal,
    setIsCartOpen,
    deliveryAddress,
    setIsAddressModalOpen,
    deliveryMode,
    setDeliveryMode,
  } = useCart();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(Number(price || 0)) + ' PLN';
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/thuc-don?search=${encodeURIComponent(searchTerm.trim())}`);
    }
  };

  return (
    <>
      {/* 1. TOP DELIVERY & LOCATION BAR */}
      <Box sx={{ bgcolor: '#1F2226', color: '#E6E8EB', py: 0.8, fontSize: '0.82rem' }}>
        <Container maxWidth="lg">
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
            {/* Address Pill */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
              <Box
                onClick={() => setIsAddressModalOpen(true)}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.8,
                  cursor: 'pointer',
                  bgcolor: 'rgba(238, 77, 45, 0.15)',
                  px: 1.5,
                  py: 0.4,
                  borderRadius: 1.5,
                  border: '1px solid rgba(238, 77, 45, 0.4)',
                  '&:hover': { bgcolor: 'rgba(238, 77, 45, 0.25)' },
                }}
              >
                <MapPin size={15} color="#EE4D2D" />
                <Typography variant="caption" sx={{ color: '#FFF', fontWeight: 600 }}>
                  Deliver to:{' '}
                  <span style={{ color: '#FFB800' }}>
                    {deliveryAddress.length > 36 ? deliveryAddress.slice(0, 36) + '...' : deliveryAddress}
                  </span>
                </Typography>
                <Typography variant="caption" sx={{ color: '#EE4D2D', fontWeight: 800, textDecoration: 'underline' }}>
                  [Change]
                </Typography>
              </Box>

              {/* Delivery / Pickup switcher */}
              <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 0.5 }}>
                <Button
                  size="small"
                  onClick={() => setDeliveryMode('delivery')}
                  sx={{
                    color: deliveryMode === 'delivery' ? '#FFB800' : '#A0A6B1',
                    fontWeight: 700,
                    fontSize: '0.75rem',
                    p: 0,
                    minWidth: 'auto',
                  }}
                >
                  <Bike size={13} style={{ marginRight: 4 }} /> Instant Delivery{settings?.estimated_time ? ` (${settings.estimated_time})` : ''}
                </Button>
                <span style={{ color: '#555' }}>|</span>
                <Button
                  size="small"
                  onClick={() => setDeliveryMode('pickup')}
                  sx={{
                    color: deliveryMode === 'pickup' ? '#FFB800' : '#A0A6B1',
                    fontWeight: 700,
                    fontSize: '0.75rem',
                    p: 0,
                    minWidth: 'auto',
                  }}
                >
                  Store Pickup
                </Button>
              </Box>
            </Box>

            {/* Hotline & Operating Hours */}
            <Box sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center', gap: 2.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6 }}>
                <Clock size={14} color="#00B14F" />
                <Typography variant="caption">Hours: {operatingHours}</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6 }}>
                <PhoneCall size={14} color="#FFB800" />
                <Typography variant="caption">
                  Hotline:{' '}
                  <strong style={{ color: '#FFF' }}>{hotline}</strong>
                </Typography>
              </Box>
            </Box>
          </Box>
        </Container>
      </Box>

      {/* 2. MAIN APPBAR */}
      <AppBar
        position="sticky"
        sx={{
          bgcolor: '#FFFFFF',
          color: '#1F2226',
          boxShadow: '0 2px 14px rgba(0,0,0,0.06)',
          borderBottom: '2px solid #EE4D2D',
        }}
      >
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ minHeight: { xs: 68, md: 78 }, justifyContent: 'space-between', gap: { xs: 1, md: 3 } }}>
            {/* Logo */}
            <Link
              to="/"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                textDecoration: 'none',
                flexShrink: 0,
              }}
            >
              <Box
                sx={{
                  bgcolor: '#EE4D2D',
                  color: '#FFF',
                  width: { xs: 40, md: 46 },
                  height: { xs: 40, md: 46 },
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 4px 12px rgba(238, 77, 45, 0.35)',
                  flexShrink: 0,
                  transition: 'transform 0.2s ease',
                  '&:hover': {
                    transform: 'scale(1.05)',
                  },
                }}
              >
                <Bike size={24} />
              </Box>

              <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <Box
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 0.75,
                    whiteSpace: 'nowrap',
                    lineHeight: 1.1,
                  }}
                >
                  <Typography
                    component="span"
                    sx={{
                      fontWeight: 900,
                      letterSpacing: '-0.02em',
                      color: '#EE4D2D',
                      fontSize: { xs: '1.25rem', md: '1.5rem' },
                      lineHeight: 1.1,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {brandMain}
                  </Typography>
                  {brandHighlight && (
                    <Typography
                      component="span"
                      sx={{
                        fontWeight: 900,
                        letterSpacing: '-0.02em',
                        color: '#FFB800',
                        fontSize: { xs: '1.25rem', md: '1.5rem' },
                        lineHeight: 1.1,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {brandHighlight}
                    </Typography>
                  )}
                </Box>

                {slogan && (
                  <Typography
                    variant="caption"
                    sx={{
                      display: { xs: 'none', sm: 'block' },
                      color: '#6C757D',
                      fontWeight: 700,
                      letterSpacing: '0.06em',
                      fontSize: '0.62rem',
                      textTransform: 'uppercase',
                      whiteSpace: 'nowrap',
                      mt: 0.3,
                      lineHeight: 1,
                    }}
                  >
                    {slogan}
                  </Typography>
                )}
              </Box>
            </Link>

            {/* Live Search Bar */}
            <Box
              component="form"
              onSubmit={handleSearchSubmit}
              sx={{
                flexGrow: 1,
                maxWidth: 480,
                display: { xs: 'none', md: 'block' },
              }}
            >
              <TextField
                fullWidth
                size="small"
                placeholder="Search food, crispy chicken, burgers, boba tea..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search size={18} color="#EE4D2D" />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <Button
                      type="submit"
                      variant="contained"
                      color="primary"
                      size="small"
                      sx={{
                        borderRadius: 1.5,
                        px: 2,
                        py: 0.5,
                        fontWeight: 700,
                        fontSize: '0.8rem',
                        bgcolor: '#EE4D2D',
                      }}
                    >
                      Search
                    </Button>
                  ),
                  sx: {
                    borderRadius: 3,
                    bgcolor: '#F5F6F8',
                    pr: 0.5,
                    fieldset: { borderColor: '#E6E8EB' },
                    '&:hover fieldset': { borderColor: '#EE4D2D' },
                  },
                }}
              />
            </Box>

            {/* Desktop Navigation Links */}
            <Box sx={{ display: { xs: 'none', lg: 'flex' }, alignItems: 'center', gap: 0.5 }}>
              {navLinks.map((link) => {
                const isActive = location.pathname === link.path.split('?')[0];
                return (
                  <Button
                    key={link.title}
                    component={Link}
                    to={link.path}
                    sx={{
                      color: isActive ? '#EE4D2D' : '#1F2226',
                      fontWeight: isActive ? 800 : 600,
                      fontSize: '0.88rem',
                      px: 1.5,
                      py: 1,
                      borderBottom: isActive ? '3px solid #EE4D2D' : '3px solid transparent',
                      borderRadius: 0,
                      '&:hover': {
                        color: '#EE4D2D',
                        bgcolor: 'rgba(238, 77, 45, 0.04)',
                      },
                    }}
                  >
                    {link.title}
                  </Button>
                );
              })}
            </Box>

            {/* Action Cart Pill */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Button
                variant="contained"
                onClick={() => setIsCartOpen(true)}
                sx={{
                  bgcolor: '#EE4D2D',
                  color: '#FFF',
                  px: { xs: 1.5, sm: 2.2 },
                  py: 1,
                  borderRadius: 2.5,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.2,
                  boxShadow: '0 4px 14px rgba(238, 77, 45, 0.35)',
                  '&:hover': { bgcolor: '#D73211' },
                }}
              >
                <Badge badgeContent={cartCount} color="secondary" max={99}>
                  <ShoppingBag size={20} />
                </Badge>
                <Box sx={{ display: { xs: 'none', sm: 'block' }, textAlign: 'left', lineHeight: 1.2 }}>
                  <Typography variant="caption" sx={{ display: 'block', fontSize: '0.7rem', color: '#FFE0D6', fontWeight: 600 }}>
                    {cartCount > 0 ? `${cartCount} items` : 'Cart'}
                  </Typography>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800, fontSize: '0.85rem' }}>
                    {formatPrice(cartTotal)}
                  </Typography>
                </Box>
              </Button>

              {/* Mobile Drawer Trigger */}
              <IconButton
                color="inherit"
                edge="end"
                onClick={() => setMobileOpen(true)}
                sx={{ display: { lg: 'none' } }}
              >
                <MenuIcon size={26} />
              </IconButton>
            </Box>
          </Toolbar>

          {/* Mobile Search Input */}
          <Box
            component="form"
            onSubmit={handleSearchSubmit}
            sx={{
              pb: 1.5,
              display: { xs: 'block', md: 'none' },
            }}
          >
            <TextField
              fullWidth
              size="small"
              placeholder="Search crispy chicken, burgers, boba tea..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search size={18} color="#EE4D2D" />
                  </InputAdornment>
                ),
                sx: { borderRadius: 2.5, bgcolor: '#F5F6F8' },
              }}
            />
          </Box>
        </Container>
      </AppBar>

      {/* Mobile Drawer */}
      <Drawer
        anchor="right"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        PaperProps={{ sx: { width: 300, p: 2 } }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box
              sx={{
                bgcolor: '#EE4D2D',
                color: '#FFF',
                width: 32,
                height: 32,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Bike size={18} />
            </Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 900, color: '#EE4D2D', lineHeight: 1 }}>
              {brandMain} {brandHighlight && <span style={{ color: '#FFB800' }}>{brandHighlight}</span>}
            </Typography>
          </Box>
          <IconButton onClick={() => setMobileOpen(false)}>
            <X size={20} />
          </IconButton>
        </Box>
        <Divider sx={{ mb: 2 }} />

        <List>
          {navLinks.map((item) => (
            <ListItem key={item.title} disablePadding>
              <ListItemButton
                component={Link}
                to={item.path}
                onClick={() => setMobileOpen(false)}
                sx={{ borderRadius: 2, mb: 0.5 }}
              >
                <ListItemText primary={item.title} />
              </ListItemButton>
            </ListItem>
          ))}
        </List>

        <Box sx={{ mt: 'auto', pt: 2, borderTop: '1px solid #ECEEF1' }}>
          <Button
            variant="contained"
            color="primary"
            fullWidth
            onClick={() => {
              setMobileOpen(false);
              setIsCartOpen(true);
            }}
            startIcon={<ShoppingBag size={18} />}
            sx={{ py: 1.2, mb: 2 }}
          >
            View Cart ({cartCount})
          </Button>

          <Box sx={{ p: 2, bgcolor: '#FFF5F2', borderRadius: 2 }}>
            <Typography variant="caption" sx={{ fontWeight: 700, color: '#EE4D2D', display: 'block', mb: 0.5 }}>
              {settings?.estimated_time ? `${settings.estimated_time} Delivery Hotline:` : 'Delivery Hotline:'}
            </Typography>
            <Typography variant="h6" sx={{ fontWeight: 900, color: '#1F2226' }}>
              {hotline}
            </Typography>
          </Box>
        </Box>
      </Drawer>
    </>
  );
}
