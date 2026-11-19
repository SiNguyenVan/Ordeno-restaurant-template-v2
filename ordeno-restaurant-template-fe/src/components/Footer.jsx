import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Container, Grid, Typography, Box, Divider, Chip } from '@mui/material';
import { Phone, Mail, Clock, ShieldCheck, Bike, Award, MapPin } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';

export default function Footer() {
  const { settings } = useSettings();
  const brandName = settings?.restaurant_name;
  const hotline = settings?.hotline;
  const operatingHours = settings?.operating_hours;
  const email = settings?.email;
  const address = settings?.address;
  const slogan = settings?.slogan;

  const { brandMain, brandHighlight } = useMemo(() => {
    const raw = (brandName || '').trim();
    if (!raw) return { brandMain: '', brandHighlight: '' };
    const words = raw.split(/\s+/);
    if (words.length === 1) {
      return { brandMain: words[0], brandHighlight: '' };
    }
    const last = words.pop();
    return {
      brandMain: words.join(' '),
      brandHighlight: last,
    };
  }, [brandName]);
  return (
    <Box sx={{ bgcolor: '#1F2226', color: '#E6E8EB', pt: 7, pb: 4, mt: 'auto', borderTop: '4px solid #EE4D2D' }}>
      <Container maxWidth="lg">
        {/* Service Promises Bar */}
        <Grid container spacing={3} sx={{ pb: 5, borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          {[
            {
              icon: <Bike size={32} color="#EE4D2D" />,
              title: 'Fast 20 - 30 Min Delivery',
              desc: 'High-speed couriers ensuring meals arrive piping-hot and crispy.',
            },
            {
              icon: <ShieldCheck size={32} color="#00B14F" />,
              title: 'Thermal Insulation Packaging',
              desc: 'Eco-friendly boxes with 3-layer thermal insulation keeping food fresh.',
            },
            {
              icon: <Award size={32} color="#FFB800" />,
              title: 'Daily Vouchers & Free Delivery',
              desc: 'Thousands of discount codes, 0 VND shipping promos and flash deals daily.',
            },
          ].map((item, idx) => (
            <Grid size={{ xs: 12, md: 4 }} key={idx}>
              <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
                <Box sx={{ bgcolor: 'rgba(255,255,255,0.05)', p: 1.5, borderRadius: 2 }}>
                  {item.icon}
                </Box>
                <Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#FFF', mb: 0.5 }}>
                    {item.title}
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#A0A6B1', lineHeight: 1.6 }}>
                    {item.desc}
                  </Typography>
                </Box>
              </Box>
            </Grid>
          ))}
        </Grid>

        {/* Main Footer Links */}
        <Grid container spacing={4} sx={{ pt: 5, pb: 4 }}>
          {/* Brand Col */}
          <Grid size={{ xs: 12, md: 4 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2, mb: 1.5 }}>
              <Box
                sx={{
                  bgcolor: '#EE4D2D',
                  color: '#FFF',
                  width: 36,
                  height: 36,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 4px 12px rgba(238, 77, 45, 0.4)',
                  flexShrink: 0,
                }}
              >
                <Bike size={20} />
              </Box>
              <Typography
                variant="h5"
                sx={{
                  fontWeight: 900,
                  letterSpacing: '-0.02em',
                  lineHeight: 1,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 0.75,
                  whiteSpace: 'nowrap',
                }}
              >
                <span style={{ color: '#EE4D2D' }}>{brandMain}</span>
                {brandHighlight && <span style={{ color: '#FFB800' }}>{brandHighlight}</span>}
              </Typography>
            </Box>
            <Typography variant="body2" sx={{ color: '#A0A6B1', lineHeight: 1.8, mb: 2.5 }}>
              {slogan}
            </Typography>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.2 }}>
              {address && (
                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                  <MapPin size={16} color="#EE4D2D" style={{ marginTop: 3, flexShrink: 0 }} />
                  <Typography variant="body2">{address}</Typography>
                </Box>
              )}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Phone size={16} color="#EE4D2D" />
                <Typography variant="body2">
                  Delivery Hotline: <strong style={{ color: '#FFF' }}>{hotline}</strong> (Toll-Free)
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Clock size={16} color="#EE4D2D" />
                <Typography variant="body2">Hours: {operatingHours}</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Mail size={16} color="#EE4D2D" />
                <Typography variant="body2">{email}</Typography>
              </Box>
            </Box>
          </Grid>

          {/* Quick Categories */}
          <Grid size={{ xs: 6, sm: 4, md: 2.5 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#FFF', mb: 2 }}>
              Popular Categories
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {[
                { name: 'Joyful Chicken Combos', path: '/thuc-don?category=combo' },
                { name: 'KFC-Style Crispy Chicken', path: '/thuc-don?category=chicken' },
                { name: 'Flame Grilled Cheeseburgers', path: '/thuc-don?category=burger' },
                { name: 'Sweet Bolognese Spaghetti', path: '/thuc-don?category=rice-pasta' },
                { name: 'Brown Sugar Boba Tea 35K', path: '/thuc-don?category=drink' },
                { name: 'French Cheese Fries', path: '/thuc-don?category=snack' },
              ].map((c, i) => (
                <Link
                  key={i}
                  to={c.path}
                  style={{ color: '#A0A6B1', fontSize: '0.88rem', transition: 'color 0.2s' }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = '#EE4D2D')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = '#A0A6B1')}
                >
                  {c.name}
                </Link>
              ))}
            </Box>
          </Grid>

          {/* Policy & Help */}
          <Grid size={{ xs: 6, sm: 4, md: 2.5 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#FFF', mb: 2 }}>
              Customer Support
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {[
                { name: 'Refund & Return Policy', path: '/' },
                { name: 'Food Safety & Hygiene Standards', path: '/' },
                { name: 'Register as Driver Partner', path: '/' },
                { name: 'Feedback & Complaints', path: '/' },
              ].map((c, i) => (
                <Link
                  key={i}
                  to={c.path}
                  style={{ color: '#A0A6B1', fontSize: '0.88rem', transition: 'color 0.2s' }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = '#EE4D2D')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = '#A0A6B1')}
                >
                  {c.name}
                </Link>
              ))}
            </Box>
          </Grid>

          {/* Payment & Delivery Partner */}
          <Grid size={{ xs: 12, sm: 4, md: 3 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#FFF', mb: 2 }}>
              Payment Methods
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 3 }}>
              {['Cash on Delivery', 'E-Wallet', 'ZaloPay', 'Credit / Debit', 'QR Bank Pay'].map((p, i) => (
                <Chip
                  key={i}
                  label={p}
                  size="small"
                  sx={{
                    bgcolor: 'rgba(255,255,255,0.08)',
                    color: '#FFF',
                    fontWeight: 600,
                    fontSize: '0.75rem',
                  }}
                />
              ))}
            </Box>

            <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#FFF', mb: 1 }}>
              Delivery Assurance
            </Typography>
            <Typography variant="caption" sx={{ color: '#A0A6B1', display: 'block', lineHeight: 1.5 }}>
              Meals are sealed in food-grade thermal containers. Guaranteed on-time delivery with compensation for delays over 40 minutes.
            </Typography>
          </Grid>
        </Grid>

        <Divider sx={{ my: 3, borderColor: 'rgba(255,255,255,0.08)' }} />

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
          <Typography variant="caption" sx={{ color: '#7E8694' }}>
            © {new Date().getFullYear()} Ordeno Food & Delivery Co., Ltd. Online food courier operating license No. 0108968686.
          </Typography>
          <Typography variant="caption" sx={{ color: '#7E8694' }}>
            Inspired by service excellence of ShopeeFood, Jollibee & KFC
          </Typography>
        </Box>
      </Container>
    </Box>
  );
}
