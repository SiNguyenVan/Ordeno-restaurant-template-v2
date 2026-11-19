import { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createOrderSchema } from '../schemas';
import {
  Box,
  Container,
  Typography,
  Grid,
  Paper,
  TextField,
  RadioGroup,
  FormControlLabel,
  Radio,
  Button,
  Divider,
  Alert,
  LinearProgress,
  Backdrop,
  CircularProgress,
  Chip,
} from '@mui/material';
import {
  MapPin,
  Clock,
  CreditCard,
  ShieldCheck,
  ChevronLeft,
  Tag,
  Check,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';
import { validateStuartAddress, getStuartPricing } from '../services/stuartService';
import DeliveryMap from '../components/DeliveryMap';
export default function CheckoutPage() {
  const navigate = useNavigate();
  const { settings } = useSettings();
  const {
    cart,
    cartCount,
    cartSubtotal,
    deliveryFee,
    discountAmount,
    cartTotal,
    activeVoucher,
    applyVoucher,
    removeVoucher,
    deliveryAddress,
    deliveryCoords,
    setDeliveryCoords,
    setStuartShippingFee,
    deliveryMode,
    setDeliveryMode,
    placeOrder,
    isCalculating,
    cartWarnings,
    recalculateCart,
  } = useCart();

  const hasRecalculatedRef = useRef(false);

  const [errorMsg, setErrorMsg] = useState('');
  const [loadingStage, setLoadingStage] = useState('idle'); // 'idle' | 'creating' | 'redirecting'
  const [voucherInput, setVoucherInput] = useState('');
  const [voucherMsg, setVoucherMsg] = useState(null);
  const [stuartState, setStuartState] = useState({
    loading: false,
    valid: null,
    error: '',
    amount: null,
    currency: '',
  });

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(createOrderSchema),
    mode: 'onTouched',
    defaultValues: {
      fullname: '',
      phone: '',
      deliveryMode: deliveryMode || 'delivery',
      address: deliveryAddress || '',
      driverNote: '',
      deliveryTiming: 'asap',
      paymentMethod: 'payu',
    },
  });

  const paymentMethod = watch('paymentMethod');
  const watchedAddress = watch('address');

  const restaurantCoords = useMemo(() => {
    if (!settings?.restaurant_address) return null;
    try {
      const parsed =
        typeof settings.restaurant_address === 'string'
          ? JSON.parse(settings.restaurant_address)
          : settings.restaurant_address;
      if (parsed && typeof parsed.lat === 'number' && typeof (parsed.long ?? parsed.lng) === 'number') {
        return { lat: parsed.lat, long: parsed.long ?? parsed.lng };
      }
    } catch {
      return null;
    }
    return null;
  }, [settings?.restaurant_address]);

  // Tính toán và validate lại dữ liệu giỏ hàng với Backend khi vào trang Checkout
  useEffect(() => {
    if (!hasRecalculatedRef.current && cart.length > 0) {
      hasRecalculatedRef.current = true;
      recalculateCart();
    }
  }, [cart.length, recalculateCart]);

  // Đồng bộ deliveryMode và địa chỉ mặc định khi thay đổi từ context
  useEffect(() => {
    setValue('deliveryMode', deliveryMode || 'delivery', { shouldValidate: true });
  }, [deliveryMode, setValue]);

  useEffect(() => {
    if (deliveryAddress) {
      setValue('address', deliveryAddress, { shouldValidate: true });
    }
  }, [deliveryAddress, setValue]);

  // Reset trạng thái loading nếu trình duyệt khôi phục trang từ bfcache khi bấm Back từ PayU
  useEffect(() => {
    const handlePageShow = (event) => {
      if (event.persisted) {
        setLoadingStage('idle');
      }
    };
    window.addEventListener('pageshow', handlePageShow);
    return () => window.removeEventListener('pageshow', handlePageShow);
  }, []);

  const handleApplyVoucher = async (code) => {
    const targetCode = (code || voucherInput).trim();
    if (!targetCode) {
      setVoucherMsg({ type: 'error', text: 'Please enter a voucher code.' });
      return;
    }
    const res = await applyVoucher(targetCode);
    setVoucherMsg({ type: res.success ? 'success' : 'error', text: res.message });
    if (res.success) {
      setVoucherInput('');
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(Number(price || 0)) + ' PLN';
  };

  const handleQuoteStuart = async ({ address, lat, long }) => {
    const cleanAddress = address?.trim();
    if (deliveryMode !== 'delivery' || !cleanAddress) return;

    setStuartState({ loading: true, valid: null, error: '', amount: null, currency: '' });
    try {
      const customerPhone = watch('phone')?.trim();
      const validateRes = await validateStuartAddress({
        address: cleanAddress,
        ...(customerPhone ? { phone: customerPhone } : {}),
      });
      const isValid = Boolean(validateRes?.valid ?? validateRes?.data?.valid ?? validateRes?.data?.success);
      if (!isValid) {
        setStuartShippingFee(0);
        setStuartState({
          loading: false,
          valid: false,
          error: 'Address is not serviceable by Stuart delivery.',
          amount: null,
          currency: '',
        });
        return;
      }

      const pricingRes = await getStuartPricing({
        address: cleanAddress,
        lat,
        long,
        ...(customerPhone ? { phone: customerPhone } : {}),
      });
      const fee = Number(pricingRes?.shipping_fee);
      setStuartShippingFee(fee);
      setStuartState({
        loading: false,
        valid: true,
        error: '',
        amount: pricingRes?.amount ?? null,
        currency: pricingRes?.currency,
      });
    } catch (err) {
      const msg =
        typeof err === 'string'
          ? err
          : err?.response?.data?.message || err?.message || 'Unable to verify delivery address with Stuart.';
      setStuartShippingFee(0);
      setStuartState({
        loading: false,
        valid: false,
        error: msg,
        amount: null,
        currency: '',
      });
    }
  };

  const handleConfirmOrder = async (formData) => {
    const customerData = {
      name: formData.fullname.trim(),
      fullname: formData.fullname.trim(),
      phone: formData.phone.trim(),
      phoneNumber: formData.phone.trim(),
      ...(deliveryMode === 'pickup'
        ? {}
        : {
            address: formData.address?.trim() || deliveryAddress || '',
            delivery_lat: deliveryCoords?.lat ?? null,
            delivery_long: deliveryCoords?.long ?? null,
          }),
      driverNote: formData.driverNote?.trim() || '',
      deliveryTiming:
        deliveryMode === 'pickup'
          ? 'Store Pickup'
          : 'Doorstep Delivery',
      paymentMethodCode: 'PAYU',
      paymentMethod: 'PayU Online Payment',
    };

    try {
      setErrorMsg('');
      setLoadingStage('creating');
      const newOrder = await placeOrder(customerData);
      const redirectUrl = newOrder?.redirect_uri;
      if (redirectUrl) {
        setLoadingStage('redirecting');
        window.location.href = redirectUrl;
        return;
      }
      setLoadingStage('idle');
      navigate('/');
    } catch (err) {
      setLoadingStage('idle');
      console.error('Lỗi khi đặt hàng:', err);
      const serverMsg =
        err.response?.data?.message ||
        err.response?.data?.errors?.[0]?.message ||
        err.message ||
        'Unable to create order. Please try again later.';
      setErrorMsg(serverMsg);
    }
  };

  const isOrderLoading = isSubmitting || loadingStage !== 'idle';

  if (cart.length === 0 && !isOrderLoading) {
    return (
      <Box sx={{ py: 10, textAlign: 'center', minHeight: '60vh' }}>
        <Container maxWidth="sm">
          <Typography variant="h5" sx={{ fontWeight: 800, mb: 1 }}>
            Your cart is currently empty!
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
            Please select items from the menu before proceeding to checkout.
          </Typography>
          <Button variant="contained" color="primary" component={Link} to="/thuc-don">
            Explore Menu
          </Button>
        </Container>
      </Box>
    );
  }

  return (
    <Box sx={{ bgcolor: '#F5F6F8', py: 4, minHeight: '100vh' }}>
      <Container maxWidth="lg">
        <Button
          component={Link}
          to="/thuc-don"
          startIcon={<ChevronLeft size={18} />}
          sx={{ mb: 2, color: '#6C757D', fontWeight: 700 }}
        >
          Continue Shopping
        </Button>

        <Typography variant="h4" sx={{ fontWeight: 900, mb: 3, color: '#1F2226' }}>
          Checkout & Delivery
        </Typography>

        {errorMsg && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setErrorMsg('')}>
            {errorMsg}
          </Alert>
        )}

        {cartWarnings && cartWarnings.length > 0 && (
          <Alert severity="warning" sx={{ mb: 3 }}>
            {cartWarnings.map((warn, index) => (
              <Box key={index}>{warn}</Box>
            ))}
          </Alert>
        )}

        <form onSubmit={handleSubmit(handleConfirmOrder)} noValidate>
          <Grid container spacing={3}>
            {/* Left Col: Customer Info & Payment */}
            <Grid size={{ xs: 12, md: 7 }}>
              {/* 1. Delivery Method */}
              <Paper elevation={0} sx={{ p: 3, borderRadius: 3, mb: 3, bgcolor: '#FFF', border: '1px solid #ECEEF1' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <Clock size={22} color="#EE4D2D" />
                  <Typography variant="h6" sx={{ fontWeight: 800 }}>
                    1. Delivery Method
                  </Typography>
                </Box>

                <RadioGroup
                  value={deliveryMode || 'delivery'}
                  onChange={(e) => {
                    const nextMode = e.target.value;
                    setDeliveryMode(nextMode);
                    setValue('deliveryMode', nextMode, { shouldValidate: true });
                    if (nextMode === 'pickup') {
                      setStuartState({ loading: false, valid: null, error: '', amount: null, currency: '' });
                    }
                  }}
                >
                  <FormControlLabel
                    value="delivery"
                    control={<Radio color="primary" />}
                    label={
                      <Box>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                          Doorstep Delivery
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                          Delivered directly to your pinned address via Stuart courier
                        </Typography>
                      </Box>
                    }
                  />
                  <FormControlLabel
                    value="pickup"
                    control={<Radio color="primary" />}
                    label={
                      <Box>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                          Store Pickup
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                          Pick up your order at {settings?.restaurant_name} (Free shipping)
                        </Typography>
                      </Box>
                    }
                  />
                </RadioGroup>
              </Paper>

              {/* 2. Delivery Address */}
              <Paper elevation={0} sx={{ p: 3, borderRadius: 3, mb: 3, bgcolor: '#FFF', border: '1px solid #ECEEF1' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2.5 }}>
                  <MapPin size={22} color="#EE4D2D" />
                  <Typography variant="h6" sx={{ fontWeight: 800 }}>
                    2. {deliveryMode === 'delivery' ? 'Delivery Destination' : 'Pickup Information'}
                  </Typography>
                </Box>

                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      required
                      size="small"
                      label="Recipient Full Name"
                      placeholder="John Doe"
                      {...register('fullname')}
                      error={Boolean(errors.fullname)}
                      helperText={errors.fullname?.message}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      required
                      size="small"
                      label="Phone Number"
                      placeholder="+48 123 456 789"
                      {...register('phone')}
                      error={Boolean(errors.phone)}
                      helperText={errors.phone?.message}
                    />
                  </Grid>

                  {deliveryMode === 'delivery' && (
                    <>
                      <Grid size={{ xs: 12 }}>
                        <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
                          <TextField
                            fullWidth
                            required
                            size="small"
                            label="Detailed Address (House number, building, floor...)"
                            placeholder="e.g., Aleje Jerozolimskie 54, 00-024 Warszawa, Poland"
                            slotProps={{
                              inputLabel: {
                                shrink: watchedAddress ? true : undefined,
                              },
                            }}
                            {...register('address')}
                            error={Boolean(errors.address)}
                            helperText={errors.address?.message}
                          />
                          <Button
                            type="button"
                            variant="outlined"
                            size="small"
                            disabled={stuartState.loading || !watchedAddress?.trim()}
                            onClick={() =>
                              handleQuoteStuart({
                                address: watchedAddress,
                                lat: deliveryCoords?.lat,
                                long: deliveryCoords?.long,
                              })
                            }
                            sx={{ height: 40, flexShrink: 0, textTransform: 'none', fontWeight: 700 }}
                          >
                            {stuartState.loading ? 'Checking...' : 'Check Fee'}
                          </Button>
                        </Box>

                        {stuartState.error && (
                          <Alert severity="warning" sx={{ mt: 1, py: 0.25 }}>
                            {stuartState.error}
                          </Alert>
                        )}
                        {stuartState.valid && stuartState.amount !== null && (
                          <Alert severity="success" sx={{ mt: 1, py: 0.25 }}>
                            Address verified by Stuart — Shipping fee:{' '}
                            <strong>
                              {stuartState.amount} {stuartState.currency}
                            </strong>
                          </Alert>
                        )}
                      </Grid>
                      <Grid size={{ xs: 12 }}>
                        <DeliveryMap
                          address={watchedAddress || ''}
                          restaurantPosition={restaurantCoords}
                          restaurantName={settings?.restaurant_name}
                          restaurantAddress={settings?.address}
                          popupTitle="Delivery Location"
                          onSelect={(point) => {
                            if (point?.address) {
                              setValue('address', point.address, {
                                shouldValidate: true,
                                shouldDirty: true,
                                shouldTouch: true,
                              });
                              if (point.lat !== undefined && point.lng !== undefined) {
                                setDeliveryCoords({ lat: point.lat, long: point.lng });
                              }
                              handleQuoteStuart({
                                address: point.address,
                                lat: point.lat,
                                long: point.lng,
                              });
                            }
                          }}
                        />
                      </Grid>
                    </>
                  )}
                  {deliveryMode === 'pickup' && (
                    <Grid size={{ xs: 12 }}>
                      <Box sx={{ p: 2, bgcolor: '#FAFAFA', borderRadius: 2, border: '1px solid #ECEEF1' }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#1F2226' }}>
                          Pickup At: {settings?.restaurant_name}
                        </Typography>
                        <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
                          {settings?.address}
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#00B14F', fontWeight: 700, display: 'block', mt: 0.5 }}>
                          Operating Hours: {settings?.operating_hours}
                        </Typography>
                      </Box>
                    </Grid>
                  )}

                  <Grid size={{ xs: 12 }}>
                    <TextField
                      fullWidth
                      size="small"
                      label={deliveryMode === 'pickup' ? 'Order Note (optional)' : 'Note for Courier (e.g. Leave with receptionist, ring doorbell...)'}
                      placeholder={deliveryMode === 'pickup' ? 'e.g., Extra napkins, no cutlery...' : 'e.g., Call upon arrival, leave with security guard...'}
                      {...register('driverNote')}
                      error={Boolean(errors.driverNote)}
                      helperText={errors.driverNote?.message}
                    />
                  </Grid>
                </Grid>
              </Paper>

              {/* 3. Payment Method */}
              <Paper elevation={0} sx={{ p: 3, borderRadius: 3, bgcolor: '#FFF', border: '1px solid #ECEEF1' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <CreditCard size={22} color="#EE4D2D" />
                  <Typography variant="h6" sx={{ fontWeight: 800 }}>
                    3. Payment Method
                  </Typography>
                </Box>

                <RadioGroup value={paymentMethod} onChange={(e) => setValue('paymentMethod', e.target.value)}>
                  <FormControlLabel
                    value="payu"
                    control={<Radio color="primary" />}
                    label={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <CreditCard size={20} color="#0068FF" />
                        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                          PayU Online Payment
                        </Typography>
                      </Box>
                    }
                    sx={{ p: 1, borderRadius: 2, border: paymentMethod === 'payu' ? '1.5px solid #EE4D2D' : '1px solid #ECEEF1' }}
                  />
                </RadioGroup>
              </Paper>
            </Grid>

            {/* Right Col: Order Summary & Confirm Button */}
            <Grid size={{ xs: 12, md: 5 }}>
              <Paper elevation={0} sx={{ p: 3, borderRadius: 3, bgcolor: '#FFF', border: '1px solid #ECEEF1', position: 'sticky', top: 90 }}>
                <Typography variant="h6" sx={{ fontWeight: 800, mb: 2 }}>
                  Your Order ({cartCount} items)
                </Typography>

                {/* Items preview */}
                <Box sx={{ maxHeight: 260, overflowY: 'auto', mb: 2 }}>
                  {cart.map((item) => {
                    const itemKey = item.cartItemId || item.id;
                    const isItemInvalid = item.is_invalid || item.is_available === false;
                    const displayItemPrice = isItemInvalid ? 0 : item.price * item.quantity;
                    return (
                      <Box key={itemKey} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', py: 1, borderBottom: '1px solid #F5F6F8', gap: 1 }}>
                        <Box sx={{ display: 'flex', gap: 1, minWidth: 0 }}>
                          <Typography variant="caption" sx={{ fontWeight: 800, color: isItemInvalid ? '#DC2626' : '#EE4D2D', flexShrink: 0 }}>
                            {item.quantity}x
                          </Typography>
                          <Box sx={{ minWidth: 0 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap' }}>
                              <Typography
                                variant="caption"
                                sx={{
                                  fontWeight: 700,
                                  textDecoration: isItemInvalid ? 'line-through' : 'none',
                                  color: isItemInvalid ? 'text.secondary' : 'text.primary',
                                }}
                              >
                                {item.name}
                              </Typography>
                              {isItemInvalid && (
                                <Chip
                                  label="Không hợp lệ"
                                  size="small"
                                  color="error"
                                  sx={{ height: 18, fontSize: '0.65rem', fontWeight: 800 }}
                                />
                              )}
                            </Box>
                            {item.options?.selectedOptionNames && item.options.selectedOptionNames.length > 0 && (
                              <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.7rem', display: 'block' }}>
                                + {item.options.selectedOptionNames.join(', ')}
                              </Typography>
                            )}
                            {item.note && (
                              <Typography variant="caption" sx={{ color: 'text.secondary', fontStyle: 'italic', fontSize: '0.68rem', display: 'block' }}>
                                Ghi chú: {item.note}
                              </Typography>
                            )}
                          </Box>
                        </Box>
                        <Typography
                          variant="caption"
                          sx={{ fontWeight: 700, flexShrink: 0, color: isItemInvalid ? '#DC2626' : 'text.primary' }}
                        >
                          {formatPrice(displayItemPrice)}
                        </Typography>
                      </Box>
                    );
                  })}
                </Box>

                <Divider sx={{ my: 1.5 }} />

                {/* Voucher Code Section */}
                <Box sx={{ mb: 2, p: 1.5, bgcolor: '#FAFBFC', borderRadius: 2, border: '1px dashed #D1D5DB' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.2 }}>
                    <Tag size={16} color="#EE4D2D" />
                    <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                      Voucher Code
                    </Typography>
                  </Box>

                  {isCalculating && (
                    <LinearProgress
                      color="primary"
                      sx={{
                        height: 3,
                        mb: 1.2,
                        borderRadius: 2,
                        bgcolor: '#FFE0D6',
                        '& .MuiLinearProgress-bar': { bgcolor: '#EE4D2D' },
                      }}
                    />
                  )}

                  <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
                    <TextField
                      size="small"
                      fullWidth
                      placeholder="Enter voucher code (e.g. FREESHIP)"
                      value={voucherInput}
                      onChange={(e) => setVoucherInput(e.target.value.toUpperCase())}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleApplyVoucher();
                        }
                      }}
                      sx={{
                        bgcolor: '#FFF',
                        input: { textTransform: 'uppercase', fontWeight: 700, fontSize: '0.85rem' },
                      }}
                    />
                    <Button
                      type="button"
                      variant="contained"
                      color="primary"
                      disabled={isCalculating}
                      onClick={() => handleApplyVoucher()}
                      sx={{ flexShrink: 0, fontWeight: 700 }}
                    >
                      {isCalculating ? 'Applying...' : 'Apply'}
                    </Button>
                  </Box>

                  {voucherMsg && (
                    <Alert
                      severity={voucherMsg.type}
                      sx={{ py: 0.4, px: 1, mb: 1, fontSize: '0.78rem' }}
                      onClose={() => setVoucherMsg(null)}
                    >
                      {voucherMsg.text}
                    </Alert>
                  )}

                  {activeVoucher && (
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        bgcolor: '#FFF5F2',
                        p: 1,
                        borderRadius: 1.5,
                        border: '1px solid #FFE0D6',
                        mb: 1,
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                        <Check size={16} color="#00B14F" />
                        <Typography variant="caption" sx={{ fontWeight: 700, color: '#EE4D2D' }}>
                          Applied: {activeVoucher.code} ({activeVoucher.title})
                        </Typography>
                      </Box>
                      <Button
                        type="button"
                        size="small"
                        color="error"
                        disabled={isCalculating}
                        onClick={() => {
                          removeVoucher();
                          setVoucherMsg(null);
                        }}
                        sx={{ fontSize: '0.7rem', p: 0, minWidth: 'auto' }}
                      >
                        Remove
                      </Button>
                    </Box>
                  )}
                </Box>

                <Divider sx={{ my: 1.5 }} />

                {/* Costs breakdown */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>Subtotal:</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>{formatPrice(cartSubtotal)}</Typography>
                </Box>

                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>Delivery Fee:</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: deliveryFee === 0 ? '#00B14F' : '#1F2226' }}>
                    {deliveryFee === 0 ? 'Free Shipping (0.00 PLN)' : formatPrice(deliveryFee)}
                  </Typography>
                </Box>

                {discountAmount > 0 && (
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2" sx={{ color: '#00B14F' }}>
                      Voucher ({activeVoucher?.code}):
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#00B14F' }}>
                      -{formatPrice(discountAmount)}
                    </Typography>
                  </Box>
                )}

                <Divider sx={{ my: 1.5 }} />

                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', mb: 3 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>Total Payment:</Typography>
                  <Typography variant="h5" sx={{ fontWeight: 900, color: '#EE4D2D' }}>
                    {formatPrice(cartTotal)}
                  </Typography>
                </Box>

                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                  fullWidth
                  size="large"
                  disabled={isOrderLoading}
                  sx={{
                    py: 1.5,
                    fontSize: '1.05rem',
                    fontWeight: 800,
                    bgcolor: '#EE4D2D',
                    boxShadow: '0 6px 20px rgba(238, 77, 45, 0.4)',
                    '&:hover': { bgcolor: '#D73211' },
                  }}
                >
                  {loadingStage === 'redirecting'
                    ? 'Redirecting to PayU...'
                    : isOrderLoading
                      ? 'Placing Order...'
                      : `Confirm Order (${formatPrice(cartTotal)})`}
                </Button>

                <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', gap: 1, justifyContent: 'center' }}>
                  <ShieldCheck size={16} color="#00B14F" />
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    Safe, secure & guaranteed 20-minute delivery
                  </Typography>
                </Box>
              </Paper>
            </Grid>
          </Grid>
        </form>
      </Container>

      <Backdrop
        open={isOrderLoading}
        sx={{
          zIndex: (theme) => theme.zIndex.modal + 10,
          bgcolor: 'rgba(17, 24, 39, 0.72)',
          backdropFilter: 'blur(4px)',
        }}
      >
        <Paper
          elevation={0}
          sx={{
            p: 4,
            borderRadius: 3,
            textAlign: 'center',
            maxWidth: 380,
            mx: 2,
            bgcolor: '#FFF',
          }}
        >
          <CircularProgress size={44} sx={{ color: '#EE4D2D', mb: 2 }} />
          <Typography variant="h6" sx={{ fontWeight: 800, color: '#1F2226', mb: 0.75 }}>
            {loadingStage === 'redirecting'
              ? 'Redirecting to PayU...'
              : 'Creating your order...'}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {loadingStage === 'redirecting'
              ? 'Please wait while we load the PayU payment page.'
              : 'Please wait a moment and do not close this window.'}
          </Typography>
        </Paper>
      </Backdrop>
    </Box>
  );
}
