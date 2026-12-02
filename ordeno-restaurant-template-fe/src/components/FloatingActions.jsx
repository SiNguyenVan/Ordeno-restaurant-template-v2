import { useState, useEffect } from 'react';
import { Box, Fab, Tooltip, Zoom, Badge } from '@mui/material';
import { ShoppingBag, PhoneCall, ArrowUp } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';

export default function FloatingActions() {
  const { cartCount, setIsCartOpen } = useCart();
  const { settings } = useSettings();
  const hotline = settings?.hotline;
  const [showTopBtn, setShowTopBtn] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowTopBtn(window.scrollY > 350);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <Box
      sx={{
        position: 'fixed',
        bottom: { xs: 20, sm: 28 },
        right: { xs: 16, sm: 28 },
        display: 'flex',
        flexDirection: 'column',
        gap: 1.5,
        zIndex: 1000,
      }}
    >
      {/* Scroll to Top */}
      <Zoom in={showTopBtn}>
        <Tooltip title="Przewiń na górę" placement="left">
          <Fab
            size="small"
            onClick={scrollToTop}
            sx={{
              bgcolor: '#FFFFFF',
              color: '#1F2226',
              boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
              '&:hover': { bgcolor: '#F5F6F8' },
            }}
          >
            <ArrowUp size={18} />
          </Fab>
        </Tooltip>
      </Zoom>

      {/* Floating Cart Button */}
      <Tooltip title="Zobacz koszyk" placement="left">
        <Fab
          onClick={() => setIsCartOpen(true)}
          sx={{
            bgcolor: '#EE4D2D',
            color: '#FFFFFF',
            boxShadow: '0 6px 20px rgba(238, 77, 45, 0.45)',
            '&:hover': { bgcolor: '#D73211' },
          }}
        >
          <Badge badgeContent={cartCount} color="secondary">
            <ShoppingBag size={22} />
          </Badge>
        </Fab>
      </Tooltip>

      {/* Hotline Call Pulse Button */}
      <Tooltip title={`Infolinia dostaw: ${hotline}`} placement="left">
        <Fab
          href={`tel:${hotline}`}
          component="a"
          sx={{
            bgcolor: '#00B14F',
            color: '#FFFFFF',
            boxShadow: '0 6px 20px rgba(0, 177, 79, 0.45)',
            animation: 'deliveryPulse 2s infinite',
            '&:hover': { bgcolor: '#009240' },
          }}
        >
          <PhoneCall size={22} />
        </Fab>
      </Tooltip>
    </Box>
  );
}
