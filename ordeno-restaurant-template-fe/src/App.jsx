import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { ThemeProvider, CssBaseline, Box } from '@mui/material';
import { theme } from './theme/theme';
import { SettingsProvider } from './context/SettingsContext';
import { CartProvider } from './context/CartContext';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import AddressModal from './components/AddressModal';
import FloatingActions from './components/FloatingActions';

import HomePage from './pages/HomePage';
import MenuPage from './pages/MenuPage';
import CheckoutPage from './pages/CheckoutPage';
import PaymentStatusPage from './pages/PaymentStatusPage';
import PromotionsPage from './pages/PromotionsPage';
import AdminPage from './pages/AdminPage';
import AdminLoginPage from './pages/AdminLoginPage';
import { AdminAuthProvider } from './context/AdminAuthContext';

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function AppContent() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', width: '100%', overflowX: 'hidden' }}>
      {!isAdmin && <Navbar />}
      <Box component="main" sx={{ flexGrow: 1, minWidth: 0, width: '100%' }}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/thuc-don" element={<MenuPage />} />
          <Route path="/menu" element={<MenuPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/payment/status" element={<PaymentStatusPage />} />
          <Route path="/payment/status/:orderCode" element={<PaymentStatusPage />} />
          <Route path="/khuyen-mai" element={<PromotionsPage />} />
          <Route path="/promotions" element={<PromotionsPage />} />
          <Route path="/vouchers" element={<PromotionsPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/admin/:section" element={<AdminPage />} />
        </Routes>
      </Box>
      {!isAdmin && <Footer />}
      {!isAdmin && <CartDrawer />}
      {!isAdmin && <AddressModal />}
      {!isAdmin && <FloatingActions />}
    </Box>
  );
}

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <SettingsProvider>
        <CartProvider>
          <AdminAuthProvider>
            <Router>
              <ScrollToTop />
              <AppContent />
            </Router>
          </AdminAuthProvider>
        </CartProvider>
      </SettingsProvider>
    </ThemeProvider>
  );
}
