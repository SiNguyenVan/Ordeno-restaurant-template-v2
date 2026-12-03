import { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  Paper,
  Button,
  Chip,
  Alert,
} from '@mui/material';
import { Tag, Check, Copy } from 'lucide-react';
import { getVouchers } from '../services/productService';
import { useCart } from '../context/CartContext';

export default function PromotionsPage() {
  const { applyVoucher, setIsCartOpen } = useCart();
  const [copiedCode, setCopiedCode] = useState(null);
  const [alertMsg, setAlertMsg] = useState(null);
  const [vouchersList, setVouchersList] = useState([]);

  useEffect(() => {
    getVouchers()
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setVouchersList(
            data.map((v) => ({
              ...v,
              badge: v.discount_type === 'PERCENT' ? `-${v.discount_value}%` : `-${v.discount_value} PLN`,
              expiry: 'Ważny do: 31.12',
            }))
          );
        }
      })
      .catch(() => {});
  }, []);

  const displayVouchers = vouchersList;

  const handleApply = (code) => {
    const res = applyVoucher(code);
    setAlertMsg(res);
    setIsCartOpen(true);
  };

  const handleCopy = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <Box sx={{ bgcolor: '#F5F6F8', py: 5, minHeight: '100vh' }}>
      <Container maxWidth="lg">
        {/* Banner */}
        <Box sx={{ bgcolor: '#EE4D2D', color: '#FFF', p: { xs: 3, md: 5 }, borderRadius: 3.5, mb: 4, textAlign: 'center' }}>
          <Box sx={{ display: 'inline-flex', p: 1.2, bgcolor: 'rgba(255,255,255,0.2)', borderRadius: '50%', mb: 1.5 }}>
            <Tag size={32} color="#FFF" />
          </Box>
          <Typography variant="h4" sx={{ fontWeight: 900, mb: 1 }}>
            Centrum kuponów i darmowej dostawy
          </Typography>
          <Typography variant="body1" sx={{ color: '#FFE0D6', maxWidth: 600, mx: 'auto' }}>
            Odbieraj kupony na dostawę za 0 PLN, rabaty do 50 PLN oraz specjalne zniżki na zestawy rodzinne aktualizowane codziennie!
          </Typography>
        </Box>

        {alertMsg && (
          <Alert severity={alertMsg.success ? 'success' : 'error'} sx={{ mb: 3 }} onClose={() => setAlertMsg(null)}>
            {alertMsg.message}
          </Alert>
        )}

        {/* Voucher Cards Grid */}
        {displayVouchers.length === 0 ? (
          <Paper elevation={0} sx={{ p: 4, textAlign: 'center', borderRadius: 3, bgcolor: '#FFF', border: '1px solid #ECEEF1' }}>
            <Typography variant="body1" sx={{ color: 'text.secondary' }}>
              Obecnie brak aktywnych promocji i kuponów. Zajrzyj wkrótce!
            </Typography>
          </Paper>
        ) : (
          <Grid container spacing={3}>
            {displayVouchers.map((v) => (
            <Grid size={{ xs: 12, md: 6 }} key={v.code}>
              <Paper
                elevation={0}
                sx={{
                  p: { xs: 2, sm: 3 },
                  borderRadius: 3,
                  bgcolor: '#FFF',
                  border: '1.5px solid #ECEEF1',
                  borderLeft: '6px solid #EE4D2D',
                  display: 'flex',
                  flexDirection: { xs: 'column', lg: 'row' },
                  justifyContent: 'space-between',
                  alignItems: { xs: 'stretch', lg: 'center' },
                  gap: 2,
                  height: '100%',
                  boxShadow: '0 2px 10px rgba(0,0,0,0.04)',
                  transition: 'all 0.2s',
                  '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 6px 18px rgba(0,0,0,0.08)' },
                }}
              >
                <Box sx={{ flexGrow: 1 }}>
                  <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', mb: 1 }}>
                    <Chip label={v.badge} size="small" sx={{ bgcolor: '#FFF5F2', color: '#EE4D2D', fontWeight: 800 }} />
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>{v.expiry}</Typography>
                  </Box>

                  <Typography variant="h6" sx={{ fontWeight: 800, color: '#1F2226', mb: 0.5 }}>
                    {v.title}
                  </Typography>

                  <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1.5, lineHeight: 1.4 }}>
                    {v.description}
                  </Typography>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ bgcolor: '#F5F6F8', border: '1px dashed #D1D5DB', px: 1.5, py: 0.5, borderRadius: 1.5 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 900, color: '#EE4D2D', letterSpacing: '0.05em' }}>
                        {v.code}
                      </Typography>
                    </Box>

                    <Button
                      size="small"
                      onClick={() => handleCopy(v.code)}
                      startIcon={copiedCode === v.code ? <Check size={14} /> : <Copy size={14} />}
                      sx={{ color: '#6C757D', fontSize: '0.75rem', fontWeight: 700 }}
                    >
                      {copiedCode === v.code ? 'Skopiowano' : 'Kopiuj kod'}
                    </Button>
                  </Box>
                </Box>

                <Button
                  variant="contained"
                  color="primary"
                  onClick={() => handleApply(v.code)}
                  sx={{
                    px: 3,
                    py: 1.2,
                    fontWeight: 800,
                    bgcolor: '#EE4D2D',
                    flexShrink: 0,
                    alignSelf: { xs: 'stretch', lg: 'center' },
                    whiteSpace: 'nowrap',
                  }}
                >
                  Zastosuj teraz
                </Button>
              </Paper>
            </Grid>
          ))}
        </Grid>
      )}
      </Container>
    </Box>
  );
}
