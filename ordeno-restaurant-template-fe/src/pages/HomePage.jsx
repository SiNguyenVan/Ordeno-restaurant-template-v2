import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Grid,
  Button,
  Chip,
  Paper,
  Skeleton,
} from '@mui/material';
import {
  Flame,
  Bike,
  Tag,
  Sparkles,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';
import { banners } from '../config/restaurantConfig';
import {
  getFeaturedProducts,
  getRandomProducts,
  getCategories,
  getVouchers,
} from '../services/productService';
import FoodCard from '../components/FoodCard';
import CategoryIcon from '../components/CategoryIcon';
import { useCart } from '../context/CartContext';

export default function HomePage() {
  const navigate = useNavigate();
  const { applyVoucher, setIsCartOpen } = useCart();
  const [activeTab, setActiveTab] = useState('all');
  const [currentBanner, setCurrentBanner] = useState(0);

  // Danh mục và voucher tải từ Backend qua Axios Interceptor
  const [categories, setCategories] = useState([]);
  const [vouchersList, setVouchersList] = useState([]);

  // Section 1: 8 sản phẩm Feature (Nổi bật)
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loadingFeatured, setLoadingFeatured] = useState(true);

  // Section 2: 8 sản phẩm Random (Ngẫu nhiên)
  const [randomProducts, setRandomProducts] = useState([]);
  const [loadingRandom, setLoadingRandom] = useState(true);

  // Flash sale countdown timer simulation
  const [timeLeft, setTimeLeft] = useState({ hours: 12, minutes: 0, seconds: 0 });

  // 1. Gọi API Section 1 qua Axios Interceptor: Lấy 8 sản phẩm Feature (Nổi bật)
  const fetchFeaturedProducts = async () => {
    try {
      setLoadingFeatured(true);
      const data = await getFeaturedProducts(8);
      setFeaturedProducts(Array.isArray(data) ? data : []);
    } catch {
      setFeaturedProducts([]);
    } finally {
      setLoadingFeatured(false);
    }
  };

  // 2. Gọi API Section 2 qua Axios Interceptor: Lấy 8 sản phẩm Random (Ngẫu nhiên)
  const fetchRandomProducts = async () => {
    try {
      setLoadingRandom(true);
      const data = await getRandomProducts(8);
      setRandomProducts(Array.isArray(data) ? data : []);
    } catch {
      setRandomProducts([]);
    } finally {
      setLoadingRandom(false);
    }
  };

  // Load ban đầu cho các API
  useEffect(() => {
    fetchFeaturedProducts();
    fetchRandomProducts();

    // Tải danh mục từ API
    getCategories()
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          const mappedCats = [
            { id: 'all', name: 'Wszystkie dania', iconName: 'Flame' },
            ...data.map((c) => ({
              id: c.slug || String(c.id),
              name: c.name,
              iconName: c.slug?.includes('combo')
                ? 'Flame'
                : c.slug?.includes('ga')
                ? 'Utensils'
                : c.slug?.includes('burger') || c.slug?.includes('com')
                ? 'Sandwich'
                : c.slug?.includes('mi-y') || c.slug?.includes('kem')
                ? 'Soup'
                : 'CupSoda',
            })),
          ];
          setCategories(mappedCats);
        } else {
          setCategories([{ id: 'all', name: 'Wszystkie dania', iconName: 'Flame' }]);
        }
      })
      .catch(() => setCategories([{ id: 'all', name: 'Wszystkie dania', iconName: 'Flame' }]));

    // Tải voucher từ API
    getVouchers()
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          const mappedVouchers = data.map((v) => ({
            ...v,
            badge: v.discount_type === 'PERCENT' ? `-${v.discount_value}%` : `-${Math.round(v.discount_value / 1000)}K`,
            expiry: 'Ważny do: 31.12',
          }));
          setVouchersList(mappedVouchers);
        } else {
          setVouchersList([]);
        }
      })
      .catch(() => setVouchersList([]));
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: 59, seconds: 59 };
        if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { hours: 3, minutes: 0, seconds: 0 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Banner rotation
  useEffect(() => {
    const bannerTimer = setInterval(() => {
      setCurrentBanner((prev) => (prev + 1) % banners.length);
    }, 4500);
    return () => clearInterval(bannerTimer);
  }, []);

  const handleClaimVoucher = (code) => {
    applyVoucher(code);
    setIsCartOpen(true);
  };

  return (
    <Box sx={{ pb: 8 }}>
      {/* 1. HERO PROMO BANNER CAROUSEL */}
      <Box sx={{ bgcolor: '#FFF', py: { xs: 2, md: 3 }, borderBottom: '1px solid #ECEEF1' }}>
        <Container maxWidth="lg">
          <Grid container spacing={2}>
            {/* Main Big Banner */}
            <Grid size={{ xs: 12, md: 8 }}>
              <Paper
                elevation={0}
                sx={{
                  position: 'relative',
                  minHeight: { xs: 240, sm: 290, md: 340 },
                  height: 'auto',
                  borderRadius: 3.5,
                  overflow: 'hidden',
                  background: banners[currentBanner].bgColor,
                  color: '#FFF',
                  display: 'flex',
                  alignItems: 'center',
                  p: { xs: 2.5, sm: 4, md: 5 },
                  pb: { xs: 5, sm: 5 },
                  boxShadow: '0 8px 24px rgba(238, 77, 45, 0.2)',
                  transition: 'background 0.5s ease',
                }}
              >
                <Box sx={{ zIndex: 2, maxWidth: { xs: '85%', sm: '65%' } }}>
                  <Chip
                    label={banners[currentBanner].badge}
                    sx={{
                      bgcolor: '#FFB800',
                      color: '#1F2226',
                      fontWeight: 800,
                      fontSize: { xs: '0.7rem', sm: '0.75rem' },
                      mb: 1.5,
                    }}
                  />
                  <Typography
                    variant="h4"
                    sx={{
                      fontWeight: 900,
                      lineHeight: 1.15,
                      fontSize: { xs: '1.35rem', sm: '2.1rem', md: '2.4rem' },
                      mb: 1.5,
                      textShadow: '0 2px 8px rgba(0,0,0,0.2)',
                    }}
                  >
                    {banners[currentBanner].title}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      color: '#FFF',
                      opacity: 0.9,
                      fontSize: { xs: '0.8rem', sm: '0.95rem' },
                      mb: 2.5,
                      display: { xs: 'none', sm: 'block' },
                    }}
                  >
                    {banners[currentBanner].subtitle}
                  </Typography>
                  <Button
                    variant="contained"
                    onClick={() => navigate('/thuc-don')}
                    sx={{
                      bgcolor: '#FFF',
                      color: '#EE4D2D',
                      fontWeight: 800,
                      px: { xs: 2.2, sm: 3 },
                      py: { xs: 0.8, sm: 1 },
                      fontSize: { xs: '0.82rem', sm: '0.9rem' },
                      borderRadius: 2,
                      '&:hover': { bgcolor: '#F5F5F5' },
                    }}
                  >
                    {banners[currentBanner].cta}
                  </Button>
                </Box>

                {/* Banner Image */}
                <Box
                  component="img"
                  src={banners[currentBanner].image}
                  alt={banners[currentBanner].title}
                  sx={{
                    position: 'absolute',
                    right: { xs: -20, sm: 0 },
                    bottom: 0,
                    top: 0,
                    width: { xs: '55%', sm: '50%' },
                    height: '100%',
                    objectFit: 'cover',
                    opacity: { xs: 0.55, sm: 1 },
                    maskImage: 'linear-gradient(to left, rgba(0,0,0,1) 60%, rgba(0,0,0,0) 100%)',
                    WebkitMaskImage: 'linear-gradient(to left, rgba(0,0,0,1) 60%, rgba(0,0,0,0) 100%)',
                  }}
                />

                {/* Banner Dots */}
                <Box sx={{ position: 'absolute', bottom: 12, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 1 }}>
                  {banners.map((_, i) => (
                    <Box
                      key={i}
                      onClick={() => setCurrentBanner(i)}
                      sx={{
                        width: currentBanner === i ? 24 : 8,
                        height: 8,
                        borderRadius: 4,
                        bgcolor: currentBanner === i ? '#FFB800' : 'rgba(255,255,255,0.5)',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                      }}
                    />
                  ))}
                </Box>
              </Paper>
            </Grid>

            {/* Right Mini Promos */}
            <Grid size={{ xs: 12, md: 4 }}>
              <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row', md: 'column' }, gap: 2, height: '100%' }}>
                {/* Mini Box 1 */}
                <Paper
                  elevation={0}
                  onClick={() => handleClaimVoucher('FREESHIP')}
                  sx={{
                    flex: 1,
                    p: { xs: 2, sm: 2.5 },
                    borderRadius: 3,
                    bgcolor: '#FFF5F2',
                    border: '1.5px dashed #EE4D2D',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1.5,
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    '&:hover': { transform: 'scale(1.02)' },
                  }}
                >
                  <Box sx={{ minWidth: 0 }}>
                    <Chip label="DARMOWA DOSTAWA" size="small" color="primary" sx={{ fontWeight: 800, mb: 0.8 }} />
                    <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#1F2226' }}>
                      Dostawa za 0 PLN w całym mieście
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      Zamówienia powyżej 99 PLN
                    </Typography>
                  </Box>
                  <Box sx={{ bgcolor: '#EE4D2D', color: '#FFF', p: 1, borderRadius: '50%', flexShrink: 0 }}>
                    <Bike size={24} />
                  </Box>
                </Paper>

                {/* Mini Box 2 */}
                <Paper
                  elevation={0}
                  onClick={() => handleClaimVoucher('GIAM30K')}
                  sx={{
                    flex: 1,
                    p: { xs: 2, sm: 2.5 },
                    borderRadius: 3,
                    bgcolor: '#FFFBF0',
                    border: '1.5px dashed #FFB800',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1.5,
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    '&:hover': { transform: 'scale(1.02)' },
                  }}
                >
                  <Box sx={{ minWidth: 0 }}>
                    <Chip label="RABAT 30 PLN" size="small" sx={{ bgcolor: '#FFB800', color: '#1F2226', fontWeight: 800, mb: 0.8 }} />
                    <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#1F2226' }}>
                      Kupon powitalny
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      Użyj kodu: <strong>GIAM30K</strong>
                    </Typography>
                  </Box>
                  <Box sx={{ bgcolor: '#FFB800', color: '#1F2226', p: 1, borderRadius: '50%', flexShrink: 0 }}>
                    <Tag size={24} />
                  </Box>
                </Paper>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* 2. CATEGORY PILLS BAR (Scrollable, Lucide Icons Only) */}
      <Container maxWidth="lg" sx={{ mt: 3.5 }}>
        <Paper elevation={0} sx={{ p: 2, borderRadius: 3, bgcolor: '#FFFFFF', border: '1px solid #ECEEF1' }}>
          <Box
            sx={{
              display: 'flex',
              gap: 2,
              overflowX: 'auto',
              pb: 0.5,
              '&::-webkit-scrollbar': { height: 4 },
              '&::-webkit-scrollbar-thumb': { bgcolor: '#ddd', borderRadius: 2 },
            }}
          >
            {categories.map((cat) => {
              const isSelected = activeTab === cat.id;
              return (
                <Box
                  key={cat.id}
                  onClick={() => {
                    setActiveTab(cat.id);
                    navigate(cat.id === 'all' ? '/thuc-don' : `/thuc-don?category=${encodeURIComponent(cat.id)}`);
                  }}
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    flexShrink: 0,
                    width: { xs: 96, sm: 112 },
                    p: 1.2,
                    borderRadius: 2.5,
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    bgcolor: isSelected ? '#FFF5F2' : 'transparent',
                    border: isSelected ? '1.5px solid #EE4D2D' : '1.5px solid transparent',
                    '&:hover': {
                      bgcolor: '#FFF5F2',
                      transform: 'translateY(-2px)',
                    },
                  }}
                >
                  <Box
                    sx={{
                      width: 52,
                      height: 52,
                      borderRadius: '50%',
                      bgcolor: isSelected ? '#EE4D2D' : '#F5F6F8',
                      color: isSelected ? '#FFF' : '#EE4D2D',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mb: 0.8,
                      transition: 'all 0.2s',
                    }}
                  >
                    <CategoryIcon name={cat.iconName} size={24} />
                  </Box>
                  <Typography
                    variant="caption"
                    sx={{
                      fontWeight: isSelected ? 800 : 600,
                      color: isSelected ? '#EE4D2D' : '#1F2226',
                      textAlign: 'center',
                      lineHeight: 1.25,
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}
                  >
                    {cat.name}
                  </Typography>
                </Box>
              );
            })}
          </Box>
        </Paper>
      </Container>

      {/* 3. SECTION 1: FLASH SALE & FEATURED - 8 SẢN PHẨM FEATURE */}
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, sm: 3 },
            borderRadius: 3,
            bgcolor: '#FFF',
            border: '2px solid #FFE0D6',
            boxShadow: '0 4px 16px rgba(238, 77, 45, 0.08)',
          }}
        >
          {/* Flash Sale Header */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 1.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6, color: '#EE4D2D' }}>
                <Flame size={26} className="delivery-pulse" />
                <Typography variant="h5" sx={{ fontWeight: 900, letterSpacing: '-0.02em', color: '#EE4D2D', fontSize: { xs: '1.15rem', sm: '1.5rem' } }}>
                  GORĄCE OFERTY DNIA
                </Typography>
              </Box>

              {/* Countdown badge */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <Box sx={{ bgcolor: '#1F2226', color: '#FFF', px: 1, py: 0.4, borderRadius: 1, fontWeight: 800, fontSize: '0.85rem' }}>
                  {String(timeLeft.hours).padStart(2, '0')}
                </Box>
                <span style={{ fontWeight: 800 }}>:</span>
                <Box sx={{ bgcolor: '#1F2226', color: '#FFF', px: 1, py: 0.4, borderRadius: 1, fontWeight: 800, fontSize: '0.85rem' }}>
                  {String(timeLeft.minutes).padStart(2, '0')}
                </Box>
                <span style={{ fontWeight: 800 }}>:</span>
                <Box sx={{ bgcolor: '#1F2226', color: '#FFF', px: 1, py: 0.4, borderRadius: 1, fontWeight: 800, fontSize: '0.85rem' }}>
                  {String(timeLeft.seconds).padStart(2, '0')}
                </Box>
              </Box>
            </Box>

            <Button
              component={Link}
              to="/thuc-don"
              endIcon={<ChevronRight size={18} />}
              sx={{ color: '#EE4D2D', fontWeight: 800, fontSize: '0.9rem' }}
            >
              Zobacz wszystkie oferty
            </Button>
          </Box>

          {/* Section 1 Grid: 8 sản phẩm Feature */}
          <Grid container spacing={2.5}>
            {loadingFeatured ? (
              Array.from({ length: 8 }).map((_, index) => (
                <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }} key={index}>
                  <Box sx={{ p: 2, bgcolor: '#F8F9FA', borderRadius: 3, border: '1px solid #ECEEF1' }}>
                    <Skeleton variant="rectangular" height={180} sx={{ borderRadius: 2, mb: 1.5 }} />
                    <Skeleton variant="text" height={26} width="85%" sx={{ mb: 0.5 }} />
                    <Skeleton variant="text" height={18} width="45%" sx={{ mb: 1 }} />
                    <Skeleton variant="text" height={22} width="60%" />
                  </Box>
                </Grid>
              ))
            ) : (
              featuredProducts.map((food) => (
                <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }} key={food.id}>
                  <FoodCard food={food} />
                </Grid>
              ))
            )}
          </Grid>
        </Paper>
      </Container>

      {/* 4. VOUCHERS CLAIM BAR */}
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Tag size={22} color="#EE4D2D" style={{ flexShrink: 0 }} />
            <Typography variant="h5" sx={{ fontWeight: 800, color: '#1F2226', fontSize: { xs: '1.2rem', sm: '1.5rem' } }}>
              Codzienne kupony i darmowa dostawa
            </Typography>
          </Box>
        </Box>

        <Grid container spacing={2}>
          {vouchersList.map((v) => (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={v.code}>
              <Paper
                elevation={0}
                sx={{
                  p: 2,
                  borderRadius: 2.5,
                  bgcolor: '#FFF',
                  border: '1px solid #ECEEF1',
                  borderLeft: '4px solid #EE4D2D',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  height: '100%',
                  transition: 'all 0.2s',
                  '&:hover': { boxShadow: '0 4px 14px rgba(0,0,0,0.08)' },
                }}
              >
                <Box sx={{ mb: 1.5 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                    <Chip label={v.badge} size="small" sx={{ bgcolor: '#FFF5F2', color: '#EE4D2D', fontWeight: 800, fontSize: '0.7rem' }} />
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>{v.expiry}</Typography>
                  </Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#1F2226', mb: 0.5 }}>
                    {v.title}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', lineHeight: 1.3 }}>
                    {v.description}
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pt: 1, borderTop: '1px dashed #ECEEF1' }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 900, color: '#EE4D2D' }}>
                    {v.code}
                  </Typography>
                  <Button
                    size="small"
                    variant="contained"
                    color="primary"
                    onClick={() => handleClaimVoucher(v.code)}
                    sx={{ py: 0.4, px: 1.5, fontSize: '0.75rem', fontWeight: 800 }}
                  >
                    Odbierz
                  </Button>
                </Box>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* 5. SECTION 2: GỢI Ý NGẪU NHIÊN - 8 SẢN PHẨM RANDOM */}
      <Container maxWidth="lg" sx={{ mt: 5 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 1.5 }}>
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Sparkles size={20} color="#EE4D2D" />
              <Typography variant="overline" sx={{ color: '#EE4D2D', fontWeight: 800, letterSpacing: '0.12em' }}>
                PROPOZYCJE NA DZIŚ
              </Typography>
            </Box>
            <Typography variant="h4" sx={{ fontWeight: 900, color: '#1F2226', fontSize: { xs: '1.5rem', sm: '2.125rem' } }}>
              Co dziś zjeść?
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
            <Button
              variant="outlined"
              size="small"
              onClick={fetchRandomProducts}
              disabled={loadingRandom}
              startIcon={<RefreshCw size={16} />}
              sx={{
                color: '#EE4D2D',
                borderColor: '#EE4D2D',
                fontWeight: 700,
                fontSize: '0.85rem',
                borderRadius: 2,
                '&:hover': { borderColor: '#D73211', bgcolor: '#FFF5F2' },
              }}
            >
              Losuj inne
            </Button>

            <Button
              component={Link}
              to="/thuc-don"
              variant="contained"
              color="primary"
              endIcon={<ChevronRight size={18} />}
              sx={{ fontWeight: 700 }}
            >
              Zobacz pełne menu
            </Button>
          </Box>
        </Box>

        <Grid container spacing={2.5}>
          {loadingRandom ? (
            Array.from({ length: 8 }).map((_, index) => (
              <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }} key={index}>
                <Box sx={{ p: 2, bgcolor: '#F8F9FA', borderRadius: 3, border: '1px solid #ECEEF1' }}>
                  <Skeleton variant="rectangular" height={180} sx={{ borderRadius: 2, mb: 1.5 }} />
                  <Skeleton variant="text" height={26} width="85%" sx={{ mb: 0.5 }} />
                  <Skeleton variant="text" height={18} width="45%" sx={{ mb: 1 }} />
                  <Skeleton variant="text" height={22} width="60%" />
                </Box>
              </Grid>
            ))
          ) : (
            randomProducts.map((food) => (
              <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }} key={food.id}>
                <FoodCard food={food} />
              </Grid>
            ))
          )}
        </Grid>
      </Container>

      {/* 6. DELIVERY GUARANTEES BANNER */}
      <Container maxWidth="lg" sx={{ mt: 6 }}>
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2.5, sm: 3, md: 4 },
            borderRadius: 3.5,
            bgcolor: '#1F2226',
            color: '#FFF',
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            alignItems: { xs: 'flex-start', md: 'center' },
            justifyContent: 'space-between',
            gap: 3,
          }}
        >
          <Box sx={{ maxWidth: 620 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <Sparkles size={20} color="#FFB800" />
              <Typography variant="overline" sx={{ color: '#FFB800', fontWeight: 800, letterSpacing: '0.1em' }}>
                ZŁOTA GWARANCJA DOSTAWY
              </Typography>
            </Box>
            <Typography variant="h4" sx={{ fontWeight: 800, mb: 1.5, fontSize: { xs: '1.35rem', sm: '1.85rem', md: '2.125rem' } }}>
              Dostawa na czas — zawsze chrupiące i gorące
            </Typography>
            <Typography variant="body2" sx={{ color: '#A0A6B1', lineHeight: 1.7 }}>
              Dania są szczelnie zapakowane w termoizolacyjne opakowania spożywcze spełniające najwyższe międzynarodowe standardy. Jeśli dostawa przekroczy 40 minut, Ordeno Food przyzna Ci natychmiastowy kupon rekompensacyjny 50 PLN na kolejne zamówienie!
            </Typography>
          </Box>

          <Button
            component={Link}
            to="/thuc-don"
            variant="contained"
            color="primary"
            size="large"
            sx={{
              py: 1.5,
              px: 4,
              fontSize: '1rem',
              fontWeight: 800,
              bgcolor: '#EE4D2D',
              flexShrink: 0,
              width: { xs: '100%', md: 'auto' },
            }}
          >
            Zamów teraz
          </Button>
        </Paper>
      </Container>
    </Box>
  );
}
