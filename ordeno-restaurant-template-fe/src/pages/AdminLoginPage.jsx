import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import {
  Box,
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  InputAdornment,
  IconButton,
  FormControlLabel,
  Checkbox,
  Alert,
  Divider,
  Chip,
  CircularProgress,
} from '@mui/material';
import {
  Bike,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowLeft,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useAdminAuth } from '../context/AdminAuthContext';
import { useSettings } from '../context/SettingsContext';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAuthenticated, loading } = useAdminAuth();
  const { settings } = useSettings();

  const [identifier, setIdentifier] = useState('admin@ordenofood.com');
  const [password, setPassword] = useState('admin123');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  // Redirect to /admin if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      const from = location.state?.from?.pathname || '/admin';
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, location]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!identifier.trim() || !password.trim()) {
      setErrorMessage('Podaj nazwę użytkownika/e-mail oraz hasło.');
      return;
    }

    try {
      await login(identifier, password, rememberMe);
      navigate('/admin');
    } catch (err) {
      setErrorMessage(
        typeof err === 'string'
          ? err
          : err?.message || 'Nieprawidłowa nazwa użytkownika lub hasło.'
      );
    }
  };

  const handleQuickFill = (demoId, demoPass) => {
    setIdentifier(demoId);
    setPassword(demoPass);
    setErrorMessage('');
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: '#F5F6F8',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        p: { xs: 2, sm: 3 },
        position: 'relative',
        backgroundImage:
          'radial-gradient(#EE4D2D 0.75px, transparent 0.75px), radial-gradient(#1F2226 0.75px, #F5F6F8 0.75px)',
        backgroundSize: '30px 30px',
        backgroundPosition: '0 0, 15px 15px',
      }}
    >
      {/* Return to Storefront link */}
      <Box sx={{ position: 'absolute', top: 24, left: { xs: 16, sm: 32 } }}>
        <Button
          component={Link}
          to="/"
          startIcon={<ArrowLeft size={16} />}
          sx={{
            color: '#4A5568',
            fontWeight: 700,
            fontSize: '0.85rem',
            bgcolor: '#FFF',
            border: '1px solid #ECEEF1',
            boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
            '&:hover': { bgcolor: '#F8FAFC', color: '#EE4D2D' },
          }}
        >
          Powrót do sklepu
        </Button>
      </Box>

      <Container maxWidth="xs" sx={{ py: 4, pt: { xs: 8, sm: 4 }, px: { xs: 0, sm: 2 } }}>
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, sm: 4.5 },
            borderRadius: 4,
            border: '1px solid #ECEEF1',
            boxShadow: '0 10px 40px rgba(0, 0, 0, 0.08)',
            bgcolor: '#FFFFFF',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Top Brand Banner */}
          <Box sx={{ textAlign: 'center', mb: 3.5 }}>
            <Box
              sx={{
                bgcolor: '#EE4D2D',
                color: '#FFF',
                width: 54,
                height: 54,
                borderRadius: 3,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 8px 20px rgba(238, 77, 45, 0.35)',
                mb: 2,
              }}
            >
              <Bike size={32} />
            </Box>

            <Typography
              variant="h5"
              sx={{
                fontWeight: 900,
                color: '#1F2226',
                letterSpacing: '-0.02em',
                lineHeight: 1.2,
                mb: 0.5,
              }}
            >
              ORDENO <span style={{ color: '#FFB800' }}>ADMIN</span>
            </Typography>

            <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.85rem' }}>
              Panel zarządzania dla {settings?.restaurant_name}
            </Typography>
          </Box>

          {errorMessage && (
            <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2, fontSize: '0.82rem' }}>
              {errorMessage}
            </Alert>
          )}

          {/* Login Form */}
          <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            <Box>
              <Typography variant="caption" sx={{ fontWeight: 700, color: '#1F2226', mb: 0.75, display: 'block' }}>
                E-mail lub nazwa użytkownika
              </Typography>
              <TextField
                fullWidth
                size="small"
                placeholder="admin@ordenofood.com lub admin"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                disabled={loading}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <User size={18} color="#9CA3AF" />
                    </InputAdornment>
                  ),
                }}
              />
            </Box>

            <Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.75 }}>
                <Typography variant="caption" sx={{ fontWeight: 700, color: '#1F2226' }}>
                  Hasło
                </Typography>
              </Box>
              <TextField
                fullWidth
                size="small"
                type={showPassword ? 'text' : 'password'}
                placeholder="Wpisz hasło..."
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Lock size={18} color="#9CA3AF" />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton size="small" onClick={() => setShowPassword(!showPassword)} edge="end">
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <FormControlLabel
                control={
                  <Checkbox
                    size="small"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    sx={{ color: '#EE4D2D', '&.Mui-checked': { color: '#EE4D2D' } }}
                  />
                }
                label={<Typography variant="caption" sx={{ fontWeight: 600 }}>Zapamiętaj to urządzenie</Typography>}
              />
            </Box>

            <Button
              type="submit"
              variant="contained"
              fullWidth
              disabled={loading}
              sx={{
                bgcolor: '#EE4D2D',
                py: 1.3,
                fontWeight: 800,
                fontSize: '0.95rem',
                borderRadius: 2.5,
                boxShadow: '0 4px 14px rgba(238, 77, 45, 0.4)',
                '&:hover': { bgcolor: '#D73211', boxShadow: '0 6px 18px rgba(238, 77, 45, 0.5)' },
              }}
            >
              {loading ? <CircularProgress size={22} color="inherit" /> : 'Zaloguj się do panelu'}
            </Button>
          </Box>

          <Divider sx={{ my: 3 }} />

          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
            <ShieldCheck size={16} color="#00B14F" />
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
              Szyfrowana sesja administratora
            </Typography>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}
