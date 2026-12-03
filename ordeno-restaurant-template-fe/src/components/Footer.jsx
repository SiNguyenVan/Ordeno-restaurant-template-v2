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
    <Box sx={{ bgcolor: '#1F2226', color: '#E6E8EB', pt: { xs: 5, md: 7 }, pb: 4, mt: 'auto', borderTop: '4px solid #EE4D2D' }}>
      <Container maxWidth="lg">
        {/* Service Promises Bar */}
        <Grid container spacing={3} sx={{ pb: 5, borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          {[
            {
              icon: <Bike size={32} color="#EE4D2D" />,
              title: 'Szybka dostawa w 20–30 min',
              desc: 'Szybcy kurierzy dbają o to, aby dania dotarły gorące i chrupiące.',
            },
            {
              icon: <ShieldCheck size={32} color="#00B14F" />,
              title: 'Opakowania termoizolacyjne',
              desc: 'Ekologiczne pudełka z 3-warstwową izolacją termiczną utrzymującą świeżość potraw.',
            },
            {
              icon: <Award size={32} color="#FFB800" />,
              title: 'Codzienne kupony i darmowa dostawa',
              desc: 'Tysiące kodów rabatowych, promocji na dostawę za 0 PLN i codziennych okazji.',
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
                  lineHeight: 1.1,
                  fontSize: { xs: '1.25rem', sm: '1.5rem' },
                  display: 'inline-flex',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 0.75,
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
              <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                <Phone size={16} color="#EE4D2D" style={{ marginTop: 3, flexShrink: 0 }} />
                <Typography variant="body2">
                  Infolinia dostaw: <strong style={{ color: '#FFF' }}>{hotline}</strong> (Bezpłatna)
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                <Clock size={16} color="#EE4D2D" style={{ marginTop: 3, flexShrink: 0 }} />
                <Typography variant="body2">Godziny otwarcia: {operatingHours}</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                <Mail size={16} color="#EE4D2D" style={{ marginTop: 3, flexShrink: 0 }} />
                <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>{email}</Typography>
              </Box>
            </Box>
          </Grid>

          {/* Quick Categories */}
          <Grid size={{ xs: 12, sm: 6, md: 2.5 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#FFF', mb: 2 }}>
              Popularne kategorie
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {[
                { name: 'Zestawy z kurczakiem', path: '/thuc-don?category=combo' },
                { name: 'Chrupiący kurczak w stylu KFC', path: '/thuc-don?category=chicken' },
                { name: 'Cheeseburgery z grilla', path: '/thuc-don?category=burger' },
                { name: 'Spaghetti Bolognese', path: '/thuc-don?category=rice-pasta' },
                { name: 'Herbata bąbelkowa z brązowym cukrem', path: '/thuc-don?category=drink' },
                { name: 'Frytki z serem', path: '/thuc-don?category=snack' },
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
          <Grid size={{ xs: 12, sm: 6, md: 2.5 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#FFF', mb: 2 }}>
              Obsługa klienta
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {[
                { name: 'Polityka zwrotów i reklamacji', path: '/' },
                { name: 'Standardy bezpieczeństwa i higieny żywności', path: '/' },
                { name: 'Zostań kurierem partnerskim', path: '/' },
                { name: 'Opinie i skargi', path: '/' },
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
          <Grid size={{ xs: 12, sm: 12, md: 3 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#FFF', mb: 2 }}>
              Metody płatności
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 3 }}>
              {['Płatność przy odbiorze', 'Portfel elektroniczny', 'ZaloPay', 'Karta płatnicza', 'Płatność QR'].map((p, i) => (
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
              Gwarancja dostawy
            </Typography>
            <Typography variant="caption" sx={{ color: '#A0A6B1', display: 'block', lineHeight: 1.5 }}>
              Dania są szczelnie pakowane w pojemniki termiczne przeznaczone do kontaktu z żywnością. Gwarantujemy punktualną dostawę z rekompensatą za opóźnienia powyżej 40 minut.
            </Typography>
          </Grid>
        </Grid>

        <Divider sx={{ my: 3, borderColor: 'rgba(255,255,255,0.08)' }} />

        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, flexWrap: 'wrap', gap: { xs: 1, sm: 2 } }}>
          <Typography variant="caption" sx={{ color: '#7E8694' }}>
            © {new Date().getFullYear()} ORDENO FOOD & Delivery Sp. z o.o. Licencja na działalność kurierską nr 0108968686.
          </Typography>
          <Typography variant="caption" sx={{ color: '#7E8694' }}>
            Inspirowane najwyższymi standardami obsługi ShopeeFood, Jollibee i KFC
          </Typography>
        </Box>
      </Container>
    </Box>
  );
}
