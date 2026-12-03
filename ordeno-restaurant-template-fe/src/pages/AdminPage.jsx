import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  IconButton,
  Button,
  Badge,
  Popover,
  List,
  ListItem,
  ListItemText,
  Divider,
  Snackbar,
  Alert,
  Chip,
  Avatar,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Bell,
  Plus,
  Flame,
  CheckCircle,
  LogOut,
  User,
  ShieldCheck,
} from 'lucide-react';

import AdminSidebar, { SIDEBAR_WIDTH } from '../components/admin/AdminSidebar';
import DashboardOverview from '../components/admin/DashboardOverview';
import OrdersManagement from '../components/admin/OrdersManagement';
import MenuManagement from '../components/admin/MenuManagement';
import CategoriesManagement from '../components/admin/CategoriesManagement';
import VouchersManagement from '../components/admin/VouchersManagement';
import AdminSettings from '../components/admin/AdminSettings';
import { useAdminAuth } from '../context/AdminAuthContext';
import { useSettings } from '../context/SettingsContext';
import { getAdminOrders } from '../services/orderService';

export default function AdminPage() {
  const { section } = useParams();
  const navigate = useNavigate();
  const { adminUser, isAuthenticated, logout } = useAdminAuth();
  const { settings } = useSettings();

  // Redirect to /admin/login if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/admin/login', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  // Valid tabs for a single restaurant
  const validTabs = ['dashboard', 'orders', 'menu', 'categories', 'vouchers', 'settings'];
  const [activeTab, setActiveTab] = useState(
    section && validTabs.includes(section) ? section : 'dashboard'
  );

  useEffect(() => {
    if (section && validTabs.includes(section)) {
      setActiveTab(section);
    }
  }, [section]);

  const handleSelectTab = (tabId) => {
    setActiveTab(tabId);
    navigate(`/admin/${tabId}`);
  };

  // UI state
  const [mobileOpen, setMobileOpen] = useState(false);
  const [kitchenMode, setKitchenMode] = useState('OPEN'); // 'OPEN' | 'RUSH'
  const [notifications, setNotifications] = useState([]);
  const [notifAnchorEl, setNotifAnchorEl] = useState(null);
  const [userAnchorEl, setUserAnchorEl] = useState(null);
  const [pendingOrdersCount, setPendingOrdersCount] = useState(0);

  // Toast feedback
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });

  const showToast = (message, severity = 'success') => {
    setToast({ open: true, message, severity });
  };

  // Fetch pending orders badge count
  useEffect(() => {
    if (isAuthenticated) {
      getAdminOrders({ order_status: 'PENDING', limit: 1 })
        .then((res) => {
          if (res?.pagination?.total !== undefined) {
            setPendingOrdersCount(res.pagination.total);
          }
        })
        .catch(() => {});
    }
  }, [isAuthenticated, activeTab]);

  const unreadNotifsCount = notifications.filter((n) => n.unread).length;

  if (!isAuthenticated) {
    return null;
  }

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#F5F6F8' }}>
      {/* Sidebar Navigation */}
      <AdminSidebar
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        pendingOrdersCount={pendingOrdersCount}
      />

      {/* Main Admin Workspace */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          minWidth: 0,
          overflowX: 'hidden',
          width: { lg: `calc(100% - ${SIDEBAR_WIDTH}px)` },
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Sticky Top Header */}
        <Box
          sx={{
            position: 'sticky',
            top: 0,
            zIndex: 100,
            bgcolor: '#FFFFFF',
            borderBottom: '1px solid #ECEEF1',
            px: { xs: 2, sm: 3, md: 4 },
            py: 1.5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
            boxShadow: '0 1px 4px rgba(0,0,0,0.03)',
          }}
        >
          {/* Left: Mobile Toggle + Breadcrumb */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 1.5 }, minWidth: 0, flex: 1 }}>
            <IconButton
              onClick={() => setMobileOpen(true)}
              sx={{ display: { lg: 'none' }, color: '#1F2226', flexShrink: 0 }}
            >
              <MenuIcon size={22} />
            </IconButton>

            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography variant="caption" noWrap sx={{ color: 'text.secondary', fontWeight: 600, display: 'block' }}>
                Panel {settings?.restaurant_name} /{' '}
                <span style={{ color: '#EE4D2D', fontWeight: 700 }}>
                  {({
                    dashboard: 'Przegląd',
                    orders: 'Zamówienia',
                    menu: 'Menu',
                    categories: 'Kategorie',
                    vouchers: 'Kupony',
                    settings: 'Ustawienia',
                  })[activeTab] || activeTab}
                </span>
              </Typography>
              <Typography
                variant="h6"
                noWrap
                sx={{
                  fontWeight: 900,
                  color: '#1F2226',
                  fontSize: { xs: '1rem', sm: '1.25rem' },
                  lineHeight: 1.2,
                }}
              >
                {activeTab === 'dashboard' && 'Panel główny restauracji'}
                {activeTab === 'orders' && 'Bieżące zamówienia i dostawy'}
                {activeTab === 'menu' && 'Katalog menu i dań'}
                {activeTab === 'categories' && 'Kategorie dań'}
                {activeTab === 'vouchers' && 'Kupony promocyjne'}
                {activeTab === 'settings' && 'Profil i ustawienia restauracji'}
              </Typography>
            </Box>
          </Box>

          {/* Right: Actions, Kitchen Status Toggle, Notifications */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.75, sm: 1.5 }, flexShrink: 0 }}>
            {/* Kitchen Status Pill */}
            <Chip
              icon={
                kitchenMode === 'RUSH' ? (
                  <Flame size={14} color="#FFF" />
                ) : (
                  <CheckCircle size={14} color="#00B14F" />
                )
              }
              label={kitchenMode === 'RUSH' ? 'Kuchnia: Godziny szczytu (+15 min)' : 'Kuchnia: Tryb normalny'}
              onClick={() => {
                const next = kitchenMode === 'OPEN' ? 'RUSH' : 'OPEN';
                setKitchenMode(next);
                showToast(
                  `Tryb kuchni przełączony na: ${next === 'RUSH' ? 'Godziny szczytu (czas realizacji wydłużony o 15 min)' : 'Normalna przepustowość'}`,
                  next === 'RUSH' ? 'warning' : 'success'
                );
              }}
              sx={{
                cursor: 'pointer',
                fontWeight: 800,
                fontSize: { xs: '0.7rem', sm: '0.75rem' },
                bgcolor: kitchenMode === 'RUSH' ? '#EE4D2D' : '#E6F9EE',
                color: kitchenMode === 'RUSH' ? '#FFF' : '#00B14F',
                display: { xs: 'none', xl: 'inline-flex' },
                '&:hover': { opacity: 0.9 },
              }}
            />

            {/* Quick Add Dish Button */}
            <Button
              size="small"
              variant="contained"
              startIcon={<Plus size={16} />}
              onClick={() => handleSelectTab('menu')}
              sx={{
                bgcolor: '#EE4D2D',
                fontWeight: 800,
                fontSize: '0.78rem',
                py: 0.7,
                px: 1.6,
                whiteSpace: 'nowrap',
                flexShrink: 0,
                display: { xs: 'none', sm: 'inline-flex' },
                '&:hover': { bgcolor: '#D73211' },
              }}
            >
              Dodaj danie
            </Button>

            {/* Notifications Bell */}
            <IconButton
              onClick={(e) => setNotifAnchorEl(e.currentTarget)}
              sx={{
                bgcolor: '#F3F4F6',
                color: '#1F2226',
                '&:hover': { bgcolor: '#E5E7EB' },
              }}
            >
              <Badge badgeContent={unreadNotifsCount} color="error">
                <Bell size={19} />
              </Badge>
            </IconButton>

            {/* User Profile Avatar Pill */}
            <Box
              onClick={(e) => setUserAnchorEl(e.currentTarget)}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                cursor: 'pointer',
                p: 0.5,
                borderRadius: 2,
                '&:hover': { bgcolor: '#F3F4F6' },
              }}
            >
              <Avatar
                sx={{
                  width: 36,
                  height: 36,
                  bgcolor: adminUser?.role === 'ADMIN' ? '#EE4D2D' : '#FFB800',
                  color: '#FFF',
                  fontWeight: 800,
                  fontSize: '0.85rem',
                }}
              >
                {adminUser?.full_name
                  ? adminUser.full_name
                      .split(' ')
                      .map((w) => w[0])
                      .join('')
                      .slice(0, 2)
                      .toUpperCase()
                  : ''}
              </Avatar>
              <Box sx={{ display: { xs: 'none', md: 'block' }, textAlign: 'left', lineHeight: 1.1 }}>
                <Typography variant="body2" sx={{ fontWeight: 800, color: '#1F2226', fontSize: '0.82rem' }}>
                  {adminUser?.full_name}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.7rem' }}>
                  {adminUser?.role}
                </Typography>
              </Box>
            </Box>
          </Box>
        </Box>

        {/* User Profile & Logout Popover */}
        <Popover
          open={Boolean(userAnchorEl)}
          anchorEl={userAnchorEl}
          onClose={() => setUserAnchorEl(null)}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          PaperProps={{ sx: { width: { xs: 'calc(100vw - 32px)', sm: 260 }, maxWidth: 260, borderRadius: 2.5, p: 2, boxShadow: '0 8px 30px rgba(0,0,0,0.12)' } }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
            <Avatar
              sx={{
                width: 42,
                height: 42,
                bgcolor: adminUser?.role === 'ADMIN' ? '#EE4D2D' : '#FFB800',
                color: '#FFF',
                fontWeight: 800,
              }}
            >
              {adminUser?.full_name
                ? adminUser.full_name
                    .split(' ')
                    .map((w) => w[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()
                : ''}
            </Avatar>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 800 }} noWrap>
                {adminUser?.full_name}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }} noWrap>
                {adminUser?.email}
              </Typography>
              {adminUser?.role && (
                <Chip
                  label={adminUser.role}
                  size="small"
                  sx={{ height: 16, fontSize: '0.62rem', fontWeight: 800, mt: 0.5, bgcolor: '#FFF1ED', color: '#EE4D2D' }}
                />
              )}
            </Box>
          </Box>
          <Divider sx={{ my: 1.5 }} />
          <Button
            fullWidth
            size="small"
            variant="outlined"
            onClick={() => {
              handleSelectTab('settings');
              setUserAnchorEl(null);
            }}
            sx={{ mb: 1, borderColor: '#ECEEF1', color: '#1F2226', fontWeight: 700, fontSize: '0.8rem' }}
          >
            Profil i ustawienia restauracji
          </Button>
          <Button
            fullWidth
            size="small"
            variant="contained"
            color="error"
            startIcon={<LogOut size={16} />}
            onClick={() => {
              logout();
              setUserAnchorEl(null);
              navigate('/admin/login');
            }}
            sx={{ fontWeight: 800, fontSize: '0.8rem' }}
          >
            Wyloguj się
          </Button>
        </Popover>

        {/* Notifications Popover */}
        <Popover
          open={Boolean(notifAnchorEl)}
          anchorEl={notifAnchorEl}
          onClose={() => setNotifAnchorEl(null)}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          PaperProps={{ sx: { width: { xs: 'calc(100vw - 32px)', sm: 340 }, maxWidth: 340, borderRadius: 2.5, p: 0, boxShadow: '0 8px 30px rgba(0,0,0,0.12)' } }}
        >
          <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
              Powiadomienia kuchni ({unreadNotifsCount} nowych)
            </Typography>
            <Button
              size="small"
              onClick={() => {
                setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
              }}
              sx={{ fontSize: '0.72rem', fontWeight: 700 }}
            >
              Oznacz jako przeczytane
            </Button>
          </Box>
          <Divider />
          <List disablePadding>
            {notifications.map((n) => (
              <ListItem
                key={n.id}
                button
                onClick={() => {
                  handleSelectTab(n.targetTab);
                  setNotifAnchorEl(null);
                }}
                sx={{
                  bgcolor: n.unread ? '#FFF9F7' : 'inherit',
                  py: 1.5,
                  borderBottom: '1px solid #F1F5F9',
                }}
              >
                <ListItemText
                  primary={n.title}
                  primaryTypographyProps={{
                    fontSize: '0.82rem',
                    fontWeight: n.unread ? 800 : 600,
                    color: '#1F2226',
                  }}
                  secondary={
                    <Box component="span">
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                        {n.desc}
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#8C93A0', fontSize: '0.7rem' }}>
                        {n.time}
                      </Typography>
                    </Box>
                  }
                />
              </ListItem>
            ))}
          </List>
        </Popover>

        {/* Dynamic Page Section Body */}
        <Box sx={{ p: { xs: 2, sm: 3, md: 4 }, flexGrow: 1, minWidth: 0, maxWidth: '100%' }}>
          {activeTab === 'dashboard' && (
            <DashboardOverview
              onNavigateTab={handleSelectTab}
              onInspectOrder={() => {
                handleSelectTab('orders');
              }}
            />
          )}

          {activeTab === 'orders' && (
            <OrdersManagement onShowToast={showToast} />
          )}

          {activeTab === 'menu' && (
            <MenuManagement onShowToast={showToast} />
          )}

          {activeTab === 'categories' && (
            <CategoriesManagement onShowToast={showToast} />
          )}

          {activeTab === 'vouchers' && (
            <VouchersManagement onShowToast={showToast} />
          )}

          {activeTab === 'settings' && <AdminSettings onShowToast={showToast} />}
        </Box>
      </Box>

      {/* Global Toast Alert */}
      <Snackbar
        open={toast.open}
        autoHideDuration={3500}
        onClose={() => setToast({ ...toast, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setToast({ ...toast, open: false })}
          severity={toast.severity}
          variant="filled"
          sx={{ width: '100%', fontWeight: 700 }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
