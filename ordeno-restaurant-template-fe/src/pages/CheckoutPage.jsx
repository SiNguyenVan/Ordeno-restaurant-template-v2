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
  Bike,
  Car,
  Package,
  Footprints,
  Gauge,
} from 'lucide-react';
import { STUART_TRANSPORT_TYPE } from '../constants/enums';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';
import { validateStuartAddress, getStuartPricing } from '../services/stuartService';
import DeliveryMap from '../components/DeliveryMap';

const TRANSPORT_OPTIONS = [
  { value: STUART_TRANSPORT_TYPE.BIKE, label: 'Rower', desc: 'Szybko i ekologicznie', icon: Bike },
  { value: STUART_TRANSPORT_TYPE.MOTORBIKE, label: 'Skuter', desc: 'Najszybsza dostawa', icon: Gauge },
  { value: STUART_TRANSPORT_TYPE.CARGOBIKE, label: 'Rower cargo', desc: 'Większe paczki', icon: Package },
  { value: STUART_TRANSPORT_TYPE.CAR, label: 'Samochód', desc: 'Duże zamówienia', icon: Car },
  { value: STUART_TRANSPORT_TYPE.WALK, label: 'Kurier pieszy', desc: 'Bliskie okolice', icon: Footprints },
];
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
      transportType: STUART_TRANSPORT_TYPE.BIKE,
      address: deliveryAddress || '',
      driverNote: '',
      deliveryTiming: 'asap',
      paymentMethod: 'payu',
    },
  });

  const paymentMethod = watch('paymentMethod');
  const watchedAddress = watch('address');
  const selectedTransportType = watch('transportType') || STUART_TRANSPORT_TYPE.BIKE;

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
      setVoucherMsg({ type: 'error', text: 'Wpisz kod kuponu.' });
      return;
    }
    const res = await applyVoucher(targetCode);
    setVoucherMsg({ type: res.success ? 'success' : 'error', text: res.message });
    if (res.success) {
      setVoucherInput('');
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('pl-PL', { maximumFractionDigits: 2 }).format(Number(price || 0)) + ' PLN';
  };

  const handleQuoteStuart = async ({ address, lat, long, transportType } = {}) => {
    const cleanAddress = (address ?? watchedAddress)?.trim();
    if (deliveryMode !== 'delivery' || !cleanAddress) return;
    const activeTransport = transportType || selectedTransportType || STUART_TRANSPORT_TYPE.BIKE;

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
          error: 'Ten adres znajduje się poza strefą dostawy Stuart.',
          amount: null,
          currency: '',
        });
        return;
      }

      const pricingRes = await getStuartPricing({
        address: cleanAddress,
        lat,
        long,
        transportType: activeTransport,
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
      const detailsData = err?.response?.data?.details?.data;
      const transportErr = detailsData?.['job.transport_type'];
      let msg;
      if (transportErr) {
        const detailText = Array.isArray(transportErr) ? transportErr.join(', ') : String(transportErr);
        msg = `Wybrany środek transportu nie jest obsługiwany w tej strefie (${detailText}). Wybierz inny środek transportu.`;
      } else if (detailsData && typeof detailsData === 'object') {
        msg = Object.entries(detailsData)
          .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : String(v)}`)
          .join('; ');
      } else {
        msg =
          typeof err === 'string'
            ? err
            : err?.response?.data?.message || err?.message || 'Nie udało się zweryfikować adresu dostawy w Stuart.';
      }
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

  const handleSelectTransportType = (nextType) => {
    setValue('transportType', nextType, { shouldValidate: true, shouldDirty: true });
    if (deliveryMode === 'delivery' && watchedAddress?.trim()) {
      handleQuoteStuart({
        address: watchedAddress,
        lat: deliveryCoords?.lat,
        long: deliveryCoords?.long,
        transportType: nextType,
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
            transport_type: formData.transportType || selectedTransportType || STUART_TRANSPORT_TYPE.BIKE,
          }),
      driverNote: formData.driverNote?.trim() || '',
      deliveryTiming:
        deliveryMode === 'pickup'
          ? 'Odbiór osobisty'
          : 'Dostawa pod drzwi',
      paymentMethodCode: 'PAYU',
      paymentMethod: 'Płatność online PayU',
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
      const serverMsg =
        err.response?.data?.message ||
        err.response?.data?.errors?.[0]?.message ||
        err.message ||
        'Nie udało się utworzyć zamówienia. Spróbuj ponownie później.';
      setErrorMsg(serverMsg);
    }
  };

  const isOrderLoading = isSubmitting || loadingStage !== 'idle';

  if (cart.length === 0 && !isOrderLoading) {
    return (
      <Box sx={{ py: 10, textAlign: 'center', minHeight: '60vh' }}>
        <Container maxWidth="sm">
          <Typography variant="h5" sx={{ fontWeight: 800, mb: 1 }}>
            Twój koszyk jest obecnie pusty!
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
            Wybierz dania z menu, zanim przejdziesz do kasy.
          </Typography>
          <Button variant="contained" color="primary" component={Link} to="/thuc-don">
            Zobacz menu
          </Button>
        </Container>
      </Box>
    );
  }

  return (
    <Box sx={{ bgcolor: '#F5F6F8', py: { xs: 2.5, sm: 4 }, minHeight: '100vh' }}>
      <Container maxWidth="lg">
        <Button
          component={Link}
          to="/thuc-don"
          startIcon={<ChevronLeft size={18} />}
          sx={{ mb: 2, color: '#6C757D', fontWeight: 700 }}
        >
          Kontynuuj zakupy
        </Button>

        <Typography variant="h4" sx={{ fontWeight: 900, mb: { xs: 2, sm: 3 }, color: '#1F2226', fontSize: { xs: '1.5rem', sm: '2.125rem' } }}>
          Zamówienie i dostawa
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
              <Paper elevation={0} sx={{ p: { xs: 2, sm: 3 }, borderRadius: 3, mb: 3, bgcolor: '#FFF', border: '1px solid #ECEEF1' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <Clock size={22} color="#EE4D2D" />
                  <Typography variant="h6" sx={{ fontWeight: 800 }}>
                    1. Sposób dostawy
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
                          Dostawa pod drzwi
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                          Dostawa bezpośrednio pod wskazany adres przez kuriera Stuart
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
                          Odbiór osobisty w lokalu
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                          Odbierz zamówienie w {settings?.restaurant_name} (Bezpłatnie)
                        </Typography>
                      </Box>
                    }
                  />
                </RadioGroup>
              </Paper>

              {/* 2. Delivery Address */}
              <Paper elevation={0} sx={{ p: { xs: 2, sm: 3 }, borderRadius: 3, mb: 3, bgcolor: '#FFF', border: '1px solid #ECEEF1' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2.5 }}>
                  <MapPin size={22} color="#EE4D2D" />
                  <Typography variant="h6" sx={{ fontWeight: 800 }}>
                    2. {deliveryMode === 'delivery' ? 'Adres dostawy' : 'Dane do odbioru'}
                  </Typography>
                </Box>

                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      required
                      size="small"
                      label="Imię i nazwisko odbiorcy"
                      placeholder="Jan Kowalski"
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
                      label="Numer telefonu"
                      placeholder="+48 123 456 789"
                      {...register('phone')}
                      error={Boolean(errors.phone)}
                      helperText={errors.phone?.message}
                    />
                  </Grid>

                  {deliveryMode === 'delivery' && (
                    <>
                      <Grid size={{ xs: 12 }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1, color: '#1F2226' }}>
                          Środek transportu kuriera
                        </Typography>
                        <Box
                          sx={{
                            display: 'grid',
                            gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)', md: 'repeat(5, 1fr)' },
                            gap: 1.2,
                          }}
                        >
                          {TRANSPORT_OPTIONS.map((opt) => {
                            const IconComp = opt.icon;
                            const isSelected = selectedTransportType === opt.value;
                            return (
                              <Box
                                key={opt.value}
                                onClick={() => handleSelectTransportType(opt.value)}
                                sx={{
                                  p: 1.3,
                                  borderRadius: 2,
                                  border: isSelected ? '2px solid #EE4D2D' : '1px solid #ECEEF1',
                                  bgcolor: isSelected ? '#FFF5F2' : '#FAFAFA',
                                  cursor: 'pointer',
                                  textAlign: 'center',
                                  transition: 'all 0.15s ease',
                                  '&:hover': { borderColor: '#EE4D2D' },
                                }}
                              >
                                <Box sx={{ display: 'flex', justifyContent: 'center', mb: 0.5, color: isSelected ? '#EE4D2D' : '#6C757D' }}>
                                  <IconComp size={20} />
                                </Box>
                                <Typography variant="body2" sx={{ fontWeight: 800, color: isSelected ? '#EE4D2D' : '#1F2226', lineHeight: 1.2 }}>
                                  {opt.label}
                                </Typography>
                                <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.7rem' }}>
                                  {opt.desc}
                                </Typography>
                              </Box>
                            );
                          })}
                        </Box>
                      </Grid>
                      <Grid size={{ xs: 12 }}>
                        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 1, alignItems: { xs: 'stretch', sm: 'flex-start' } }}>
                          <TextField
                            fullWidth
                            required
                            size="small"
                            label="Dokładny adres (ulica, numer domu, piętro...)"
                            placeholder="np. Aleje Jerozolimskie 54, 00-024 Warszawa, Polska"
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
                                transportType: selectedTransportType,
                              })
                            }
                            sx={{ height: 40, width: { xs: '100%', sm: 'auto' }, flexShrink: 0, textTransform: 'none', fontWeight: 700, whiteSpace: 'nowrap' }}
                          >
                            {stuartState.loading ? 'Sprawdzanie...' : 'Sprawdź koszt'}
                          </Button>
                        </Box>

                        {stuartState.error && (
                          <Alert severity="warning" sx={{ mt: 1, py: 0.25 }}>
                            {stuartState.error}
                          </Alert>
                        )}
                        {stuartState.valid && stuartState.amount !== null && (
                          <Alert severity="success" sx={{ mt: 1, py: 0.25 }}>
                            Adres zweryfikowany przez Stuart — Koszt dostawy:{' '}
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
                          popupTitle="Lokalizacja dostawy"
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
                          Odbiór w: {settings?.restaurant_name}
                        </Typography>
                        <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
                          {settings?.address}
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#00B14F', fontWeight: 700, display: 'block', mt: 0.5 }}>
                          Godziny otwarcia: {settings?.operating_hours}
                        </Typography>
                      </Box>
                    </Grid>
                  )}

                  <Grid size={{ xs: 12 }}>
                    <TextField
                      fullWidth
                      size="small"
                      label={deliveryMode === 'pickup' ? 'Uwagi do zamówienia (opcjonalnie)' : 'Uwagi dla kuriera (np. zostawić w recepcji, zadzwonić domofonem...)'}
                      placeholder={deliveryMode === 'pickup' ? 'np. dodatkowe serwetki, bez sztućców...' : 'np. zadzwonić po przyjeździe, zostawić u ochrony...'}
                      {...register('driverNote')}
                      error={Boolean(errors.driverNote)}
                      helperText={errors.driverNote?.message}
                    />
                  </Grid>
                </Grid>
              </Paper>

              {/* 3. Payment Method */}
              <Paper elevation={0} sx={{ p: { xs: 2, sm: 3 }, borderRadius: 3, bgcolor: '#FFF', border: '1px solid #ECEEF1' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <CreditCard size={22} color="#EE4D2D" />
                  <Typography variant="h6" sx={{ fontWeight: 800 }}>
                    3. Metoda płatności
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
                          Płatność online PayU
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
              <Paper elevation={0} sx={{ p: { xs: 2, sm: 3 }, borderRadius: 3, bgcolor: '#FFF', border: '1px solid #ECEEF1', position: { xs: 'static', md: 'sticky' }, top: { md: 90 } }}>
                <Typography variant="h6" sx={{ fontWeight: 800, mb: 2 }}>
                  Twoje zamówienie ({cartCount} szt.)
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
                                  label="Niedostępne"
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
                                Uwagi: {item.note}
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
                      Kod rabatowy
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

                  <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 1, mb: 1 }}>
                    <TextField
                      size="small"
                      fullWidth
                      placeholder="Wpisz kod rabatowy (np. FREESHIP)"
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
                      sx={{ flexShrink: 0, fontWeight: 700, width: { xs: '100%', sm: 'auto' } }}
                    >
                      {isCalculating ? 'Stosowanie...' : 'Zastosuj'}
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
                        flexWrap: 'wrap',
                        gap: 1,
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
                          Zastosowano: {activeVoucher.code} ({activeVoucher.title})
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
                        Usuń
                      </Button>
                    </Box>
                  )}
                </Box>

                <Divider sx={{ my: 1.5 }} />

                {/* Costs breakdown */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>Suma częściowa:</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>{formatPrice(cartSubtotal)}</Typography>
                </Box>

                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>Koszt dostawy:</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: deliveryFee === 0 ? '#00B14F' : '#1F2226' }}>
                    {deliveryFee === 0 ? 'Darmowa dostawa (0,00 PLN)' : formatPrice(deliveryFee)}
                  </Typography>
                </Box>

                {discountAmount > 0 && (
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2" sx={{ color: '#00B14F' }}>
                      Kupon ({activeVoucher?.code}):
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#00B14F' }}>
                      -{formatPrice(discountAmount)}
                    </Typography>
                  </Box>
                )}

                <Divider sx={{ my: 1.5 }} />

                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', mb: 3 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>Razem do zapłaty:</Typography>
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
                    py: { xs: 1.3, sm: 1.5 },
                    fontSize: { xs: '0.92rem', sm: '1.05rem' },
                    fontWeight: 800,
                    bgcolor: '#EE4D2D',
                    boxShadow: '0 6px 20px rgba(238, 77, 45, 0.4)',
                    '&:hover': { bgcolor: '#D73211' },
                  }}
                >
                  {loadingStage === 'redirecting'
                    ? 'Przekierowywanie do PayU...'
                    : isOrderLoading
                      ? 'Składanie zamówienia...'
                      : `Potwierdź zamówienie (${formatPrice(cartTotal)})`}
                </Button>

                <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', gap: 1, justifyContent: 'center' }}>
                  <ShieldCheck size={16} color="#00B14F" />
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    Bezpieczna płatność i gwarantowana dostawa w 20 minut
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
              ? 'Przekierowywanie do PayU...'
              : 'Tworzenie Twojego zamówienia...'}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {loadingStage === 'redirecting'
              ? 'Proszę czekać, trwa ładowanie strony płatności PayU.'
              : 'Proszę chwilę poczekać i nie zamykać tego okna.'}
          </Typography>
        </Paper>
      </Backdrop>
    </Box>
  );
}
