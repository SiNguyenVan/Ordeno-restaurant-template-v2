import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Divider,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import { CheckCircle2, Clock, Home, ShoppingBag, XCircle, Bike, ExternalLink, Phone, User, Store } from 'lucide-react';
const formatPrice = (amount) =>
  new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(Number(amount)) + ' PLN';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function PaymentStatusPage() {
  const { orderCode: paramOrderCode } = useParams();
  const [searchParams] = useSearchParams();

  const orderCode = (paramOrderCode || searchParams.get('orderCode') || '').trim();
  const payuError = searchParams.get('error');

  const [status, setStatus] = useState(orderCode ? 'PENDING' : 'NOT_FOUND');
  const [paymentData, setPaymentData] = useState(null);
  const [connectionError, setConnectionError] = useState('');

  useEffect(() => {
    if (!orderCode) {
      setStatus('NOT_FOUND');
      return undefined;
    }

    let isClosed = false;
    let errorFallbackTimer = null;

    fetch(`${API_BASE_URL}/orders/${encodeURIComponent(orderCode)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((res) => {
        if (!isClosed && res?.success && res?.data) {
          setPaymentData(res.data);
        }
      })
      .catch(() => {});

    if (payuError) {
      errorFallbackTimer = setTimeout(() => {
        if (!isClosed) {
          setStatus((prev) => (prev === 'PENDING' ? 'FAILED' : prev));
        }
      }, 3000);
    }

    const sseUrl = `${API_BASE_URL}/payu/events/${encodeURIComponent(orderCode)}`;
    const eventSource = new EventSource(sseUrl);

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        setPaymentData(data);
        setConnectionError('');

        if (data.status === 'COMPLETED' || data.payment_status === 'PAID') {
          if (errorFallbackTimer) clearTimeout(errorFallbackTimer);
          setStatus('COMPLETED');
          const stuartTerminal = ['delivered', 'finished', 'cancelled', 'expired'].includes(
            String(data.stuart_status || '').toLowerCase()
          );
          const orderTerminal = data.order_status === 'COMPLETED' || data.order_status === 'FAILED';
          if (stuartTerminal || orderTerminal) {
            isClosed = true;
            eventSource.close();
          }
        } else if (data.status === 'FAILED' || data.payment_status === 'FAILED') {
          if (errorFallbackTimer) clearTimeout(errorFallbackTimer);
          setStatus('FAILED');
          isClosed = true;
          eventSource.close();
        } else {
          setStatus('PENDING');
        }
      } catch {
        setConnectionError('Invalid payment status response from server.');
      }
    };

    eventSource.onerror = async () => {
      if (isClosed) return;

      try {
        const res = await fetch(`${API_BASE_URL}/orders/${encodeURIComponent(orderCode)}`);
        if (!res.ok) {
          setStatus('NOT_FOUND');
          isClosed = true;
          eventSource.close();
          return;
        }
      } catch {
        // Giữ kết nối để EventSource tự thử lại nếu lỗi mạng tạm thời
      }

      setConnectionError('Reconnecting to payment confirmation stream...');
    };

    return () => {
      isClosed = true;
      if (errorFallbackTimer) clearTimeout(errorFallbackTimer);
      eventSource.close();
    };
  }, [orderCode, payuError]);

  const renderStatusContent = () => {
    if (status === 'COMPLETED') {
      return (
        <>
          <Box
            sx={{
              width: 76,
              height: 76,
              borderRadius: '50%',
              bgcolor: '#E6F9EE',
              color: '#00B14F',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mx: 'auto',
              mb: 2.5,
            }}
          >
            <CheckCircle2 size={42} />
          </Box>
          <Chip
            label="Payment Successful"
            sx={{ bgcolor: '#E6F9EE', color: '#00B14F', fontWeight: 800, mb: 1.5 }}
          />
          <Typography variant="h4" sx={{ fontWeight: 900, color: '#1F2226', mb: 1 }}>
            Thank you for your order!
          </Typography>
          {paymentData?.message && (
            <Typography variant="body1" sx={{ color: 'text.secondary', mb: 3 }}>
              {paymentData.message}
            </Typography>
          )}

          {paymentData?.delivery_method === 'pickup' ? (
            <Box
              sx={{
                textAlign: 'left',
                p: 2.5,
                mb: 3,
                borderRadius: 2.5,
                bgcolor: '#F0FDF4',
                border: '1px solid #BBF7D0',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1, mb: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Store size={20} color="#16A34A" />
                  <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#15803D' }}>
                    Store Pick-up
                  </Typography>
                </Box>
                {paymentData?.order_status && (
                  <Chip
                    size="small"
                    label={paymentData.order_status.toUpperCase()}
                    sx={{ bgcolor: '#16A34A', color: '#FFF', fontWeight: 800, fontSize: '0.7rem' }}
                  />
                )}
              </Box>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                Your order has been confirmed and is being prepared. Please visit the restaurant counter to collect your order.
              </Typography>
            </Box>
          ) : (
            <Box
              sx={{
                textAlign: 'left',
                p: 2.5,
                mb: 3,
                borderRadius: 2.5,
                bgcolor: '#FFF5F2',
                border: '1px solid #FCDAD1',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1, mb: 1.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Bike size={20} color="#EE4D2D" />
                  <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#1F2226' }}>
                    Live Courier Tracking (Stuart)
                  </Typography>
                </Box>
                {(paymentData?.stuart_status || paymentData?.order_status) && (
                  <Chip
                    size="small"
                    label={(paymentData.stuart_status ?? paymentData.order_status).toUpperCase()}
                    sx={{ bgcolor: '#EE4D2D', color: '#FFF', fontWeight: 800, fontSize: '0.7rem' }}
                  />
                )}
              </Box>

              <Stack spacing={0.75}>
                {paymentData?.stuart_job_id && (
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    Stuart Job ID: <strong>#{paymentData.stuart_job_id}</strong>
                  </Typography>
                )}
                {paymentData?.courier_name && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                    <User size={14} color="#6C757D" />
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      Courier: {paymentData.courier_name}
                    </Typography>
                  </Box>
                )}
                {paymentData?.courier_phone && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                    <Phone size={14} color="#6C757D" />
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      {paymentData.courier_phone}
                    </Typography>
                  </Box>
                )}
                {!paymentData?.stuart_job_id && (
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    Waiting for courier assignment from Stuart...
                  </Typography>
                )}
              </Stack>

              {paymentData?.stuart_tracking_url && (
                <Button
                  component="a"
                  href={paymentData.stuart_tracking_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  size="small"
                  variant="outlined"
                  endIcon={<ExternalLink size={14} />}
                  sx={{ mt: 1.5, textTransform: 'none', fontWeight: 700 }}
                >
                  Open Live Map Tracking
                </Button>
              )}
            </Box>
          )}
        </>
      );
    }

    if (status === 'FAILED') {
      return (
        <>
          <Box
            sx={{
              width: 76,
              height: 76,
              borderRadius: '50%',
              bgcolor: '#FEE2E2',
              color: '#DC2626',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mx: 'auto',
              mb: 2.5,
            }}
          >
            <XCircle size={42} />
          </Box>
          <Chip
            label="Payment Failed"
            sx={{ bgcolor: '#FEE2E2', color: '#DC2626', fontWeight: 800, mb: 1.5 }}
          />
          <Typography variant="h4" sx={{ fontWeight: 900, color: '#1F2226', mb: 1 }}>
            Payment was not completed
          </Typography>
          {paymentData?.message && (
            <Typography variant="body1" sx={{ color: 'text.secondary', mb: 3 }}>
              {paymentData.message}
            </Typography>
          )}
        </>
      );
    }

    if (status === 'NOT_FOUND') {
      return (
        <>
          <Box
            sx={{
              width: 76,
              height: 76,
              borderRadius: '50%',
              bgcolor: '#FEF3C7',
              color: '#D97706',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mx: 'auto',
              mb: 2.5,
            }}
          >
            <XCircle size={42} />
          </Box>
          <Typography variant="h4" sx={{ fontWeight: 900, color: '#1F2226', mb: 1 }}>
            Order not found
          </Typography>
          <Typography variant="body1" sx={{ color: 'text.secondary', mb: 3 }}>
            We could not find a matching order to track payment status.
          </Typography>
        </>
      );
    }

    return (
      <>
        <Box sx={{ mb: 2.5, display: 'flex', justifyContent: 'center' }}>
          <CircularProgress size={64} thickness={4} sx={{ color: '#EE4D2D' }} />
        </Box>
        <Typography variant="h4" sx={{ fontWeight: 900, color: '#1F2226', mb: 1 }}>
          Verifying your payment...
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary', mb: 3 }}>
          Please keep this page open while we receive payment confirmation from PayU.
        </Typography>
      </>
    );
  };

  return (
    <Box sx={{ bgcolor: '#F5F6F8', minHeight: '75vh', py: 8 }}>
      <Container maxWidth="sm">
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, sm: 5 },
            borderRadius: 4,
            bgcolor: '#FFF',
            border: '1px solid #ECEEF1',
            textAlign: 'center',
          }}
        >
          {renderStatusContent()}

          {connectionError && status === 'PENDING' && (
            <Alert severity="warning" sx={{ mb: 3, textAlign: 'left' }}>
              {connectionError}
            </Alert>
          )}

          {orderCode && status !== 'NOT_FOUND' && (
            <>
              <Divider sx={{ my: 2.5 }} />
              <Stack spacing={1.25} sx={{ textAlign: 'left', mb: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    Order Code
                  </Typography>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#1F2226' }}>
                    {paymentData?.order_code}
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    Method
                  </Typography>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#1F2226' }}>
                    {paymentData?.delivery_method === 'pickup' ? 'Store Pick-up' : 'Doorstep Delivery'}
                  </Typography>
                </Box>

                {paymentData?.payu_order_id && (
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      PayU Transaction ID
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#1F2226' }}>
                      {paymentData.payu_order_id}
                    </Typography>
                  </Box>
                )}

                {typeof paymentData?.total_amount === 'number' && (
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      Total Amount
                    </Typography>
                    <Typography variant="subtitle1" sx={{ fontWeight: 900, color: '#EE4D2D' }}>
                      {formatPrice(paymentData.total_amount)}
                    </Typography>
                  </Box>
                )}
              </Stack>
            </>
          )}

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} justifyContent="center">
            <Button
              component={Link}
              to="/thuc-don"
              variant="contained"
              startIcon={<ShoppingBag size={18} />}
              sx={{
                bgcolor: '#EE4D2D',
                fontWeight: 800,
                px: 3,
                py: 1.2,
                '&:hover': { bgcolor: '#D73211' },
              }}
            >
              {status === 'FAILED' ? 'Order Again' : 'Continue Ordering'}
            </Button>
            <Button
              component={Link}
              to="/"
              variant="outlined"
              startIcon={<Home size={18} />}
              sx={{ fontWeight: 700, px: 3, py: 1.2, borderColor: '#D1D5DB', color: '#1F2226' }}
            >
              Back to Home
            </Button>
          </Stack>
        </Paper>
      </Container>
    </Box>
  );
}
