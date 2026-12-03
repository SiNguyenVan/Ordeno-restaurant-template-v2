import { Link, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Chip,
  Avatar,
  Button,
  Drawer,
  Divider,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  LayoutDashboard,
  ClipboardList,
  UtensilsCrossed,
  FolderKanban,
  TicketPercent,
  Sliders,
  ExternalLink,
  Bike,
  MapPin,
  Clock,
  LogOut,
} from 'lucide-react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { useSettings } from '../../context/SettingsContext';

export const ADMIN_NAV_ITEMS = [
  { id: 'dashboard', label: 'Przegląd', icon: LayoutDashboard },
  { id: 'orders', label: 'Bieżące zamówienia', icon: ClipboardList },
  { id: 'menu', label: 'Menu i zestawy', icon: UtensilsCrossed },
  { id: 'categories', label: 'Kategorie', icon: FolderKanban },
  { id: 'vouchers', label: 'Kupony i promocje', icon: TicketPercent },
  { id: 'settings', label: 'Ustawienia restauracji', icon: Sliders },
];

export const SIDEBAR_WIDTH = 264;

function SidebarContent({
  activeTab,
  onSelectTab,
  pendingOrdersCount,
  onCloseMobile,
}) {
  const navigate = useNavigate();
  const { adminUser, logout } = useAdminAuth();
  const { settings } = useSettings();

  const restaurantName = settings?.restaurant_name;
  const restaurantAddress = settings?.address;
  const operatingHours = settings?.operating_hours;
  const isOpen = settings?.is_open;

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const displayName = adminUser?.full_name || '';
  const roleName = adminUser?.role || '';
  const userInitials = displayName
    ? displayName
        .split(' ')
        .map((w) => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : '';

  return (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: '#1F2226',
        color: '#E6E8EB',
      }}
    >
      {/* Brand Header */}
      <Box sx={{ px: 2.5, pt: 2.5, pb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
          <Box
            sx={{
              bgcolor: '#EE4D2D',
              color: '#FFF',
              width: 40,
              height: 40,
              borderRadius: 2.5,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(238, 77, 45, 0.35)',
              flexShrink: 0,
            }}
          >
            <Bike size={22} />
          </Box>
          <Box>
            <Typography
              variant="subtitle1"
              sx={{ fontWeight: 900, lineHeight: 1.1, letterSpacing: '-0.02em', color: '#FFF' }}
            >
              ORDENO <span style={{ color: '#FFB800' }}>ADMIN</span>
            </Typography>
            <Typography
              variant="caption"
              sx={{ color: '#8C93A0', fontWeight: 600, fontSize: '0.7rem', letterSpacing: '0.04em' }}
            >
              PANEL RESTAURACJI
            </Typography>
          </Box>
        </Box>

        {/* Single Restaurant Info Card */}
        <Box
          sx={{
            bgcolor: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 2,
            p: 1.5,
          }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.8 }}>
            <Typography variant="caption" sx={{ color: '#FFF', fontWeight: 800, fontSize: '0.78rem' }} noWrap>
              {restaurantName}
            </Typography>
            <Chip
              label={isOpen ? 'OTWARTE' : 'ZAMKNIĘTE'}
              size="small"
              sx={{
                height: 18,
                fontSize: '0.65rem',
                fontWeight: 900,
                bgcolor: isOpen ? 'rgba(0, 177, 79, 0.2)' : 'rgba(220, 38, 38, 0.2)',
                color: isOpen ? '#00B14F' : '#DC2626',
                border: isOpen ? '1px solid rgba(0, 177, 79, 0.5)' : '1px solid rgba(220, 38, 38, 0.5)',
              }}
            />
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.8, mb: 0.6 }}>
            <MapPin size={13} color="#FFB800" style={{ marginTop: 2, flexShrink: 0 }} />
            <Typography
              variant="caption"
              sx={{
                color: '#9CA3AF',
                fontSize: '0.72rem',
                lineHeight: 1.3,
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
              }}
            >
              {restaurantAddress}
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
            <Clock size={12} color="#00B14F" style={{ flexShrink: 0 }} />
            <Typography variant="caption" sx={{ color: '#9CA3AF', fontSize: '0.7rem' }}>
              {operatingHours}
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Navigation List */}
      <Box sx={{ flexGrow: 1, px: 1.5, py: 1, overflowY: 'auto' }}>
        <Typography
          variant="caption"
          sx={{
            px: 1.5,
            mb: 1,
            display: 'block',
            color: '#6E7684',
            fontWeight: 800,
            fontSize: '0.68rem',
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
          }}
        >
          Zarządzanie
        </Typography>
        <List disablePadding sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          {ADMIN_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <ListItemButton
                key={item.id}
                onClick={() => {
                  onSelectTab(item.id);
                  if (onCloseMobile) onCloseMobile();
                }}
                sx={{
                  borderRadius: 2,
                  px: 1.5,
                  py: 1.1,
                  bgcolor: isActive ? '#EE4D2D' : 'transparent',
                  color: isActive ? '#FFFFFF' : '#B0B6C1',
                  boxShadow: isActive ? '0 4px 12px rgba(238, 77, 45, 0.35)' : 'none',
                  '&:hover': {
                    bgcolor: isActive ? '#D73211' : 'rgba(255,255,255,0.06)',
                    color: '#FFFFFF',
                  },
                }}
              >
                <ListItemIcon sx={{ minWidth: 34, color: 'inherit' }}>
                  <Icon size={18} />
                </ListItemIcon>
                <ListItemText
                  primary={item.label}
                  primaryTypographyProps={{
                    fontSize: '0.88rem',
                    fontWeight: isActive ? 700 : 600,
                  }}
                />
                {item.showBadge && pendingOrdersCount > 0 && (
                  <Chip
                    label={pendingOrdersCount}
                    size="small"
                    sx={{
                      height: 20,
                      minWidth: 24,
                      fontSize: '0.72rem',
                      fontWeight: 800,
                      bgcolor: isActive ? '#FFF' : '#EE4D2D',
                      color: isActive ? '#EE4D2D' : '#FFF',
                      '& .MuiChip-label': { px: 0.8 },
                    }}
                  />
                )}
              </ListItemButton>
            );
          })}
        </List>
      </Box>

      {/* Bottom Storefront Link & Manager Profile */}
      <Box sx={{ p: 2, pt: 1 }}>
        <Button
          component={Link}
          to="/"
          fullWidth
          variant="outlined"
          endIcon={<ExternalLink size={15} />}
          sx={{
            mb: 2,
            borderColor: 'rgba(255,255,255,0.16)',
            color: '#E6E8EB',
            fontSize: '0.8rem',
            py: 0.85,
            '&:hover': {
              borderColor: '#FFB800',
              color: '#FFB800',
              bgcolor: 'rgba(255, 184, 0, 0.08)',
              boxShadow: 'none',
            },
          }}
        >
          Zobacz stronę sklepu
        </Button>

        <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)', mb: 1.75 }} />

        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
            <Avatar
              sx={{
                width: 36,
                height: 36,
                bgcolor: roleName === 'ADMIN' ? '#EE4D2D' : '#FFB800',
                color: '#FFF',
                fontWeight: 800,
                fontSize: '0.85rem',
                flexShrink: 0,
              }}
            >
              {userInitials}
            </Avatar>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="body2" sx={{ fontWeight: 700, color: '#FFF', lineHeight: 1.2 }} noWrap>
                {displayName}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.2 }}>
                <Chip
                  label={roleName}
                  size="small"
                  sx={{
                    height: 16,
                    fontSize: '0.62rem',
                    fontWeight: 900,
                    bgcolor: 'rgba(255,255,255,0.12)',
                    color: '#FFB800',
                  }}
                />
              </Box>
            </Box>
          </Box>

          <Tooltip title="Wyloguj się">
            <IconButton
              size="small"
              onClick={handleLogout}
              sx={{
                color: '#9CA3AF',
                '&:hover': { color: '#EF4444', bgcolor: 'rgba(239, 68, 68, 0.1)' },
              }}
            >
              <LogOut size={17} />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>
    </Box>
  );
}

export default function AdminSidebar({
  mobileOpen,
  onCloseMobile,
  activeTab,
  onSelectTab,
  pendingOrdersCount,
}) {
  return (
    <Box component="nav" sx={{ width: { lg: SIDEBAR_WIDTH }, flexShrink: { lg: 0 } }}>
      {/* Mobile Drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onCloseMobile}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', lg: 'none' },
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: SIDEBAR_WIDTH, maxWidth: '85vw', border: 'none' },
        }}
      >
        <SidebarContent
          activeTab={activeTab}
          onSelectTab={onSelectTab}
          pendingOrdersCount={pendingOrdersCount}
          onCloseMobile={onCloseMobile}
        />
      </Drawer>

      {/* Desktop Fixed Sidebar */}
      <Drawer
        variant="permanent"
        open
        sx={{
          display: { xs: 'none', lg: 'block' },
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: SIDEBAR_WIDTH,
            borderRight: 'none',
          },
        }}
      >
        <SidebarContent
          activeTab={activeTab}
          onSelectTab={onSelectTab}
          pendingOrdersCount={pendingOrdersCount}
        />
      </Drawer>
    </Box>
  );
}
