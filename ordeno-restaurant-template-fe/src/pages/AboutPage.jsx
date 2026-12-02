import { useState } from 'react';
import { Box, Container, Typography, Grid, Paper, Button } from '@mui/material';
import { Award, Heart, Sparkles, Calendar } from 'lucide-react';
import BookingModal from '../components/BookingModal';

export default function AboutPage() {
  const [bookingOpen, setBookingOpen] = useState(false);

  return (
    <Box sx={{ bgcolor: '#FBF9F5', pb: 10 }}>
      {/* Banner */}
      <Box
        sx={{
          bgcolor: '#1B1614',
          color: '#fff',
          py: 7,
          textAlign: 'center',
          borderBottom: '4px solid #8B1D1D',
          backgroundImage: `linear-gradient(rgba(23, 19, 17, 0.8), rgba(23, 19, 17, 0.9)), url('https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1600&q=80')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <Container maxWidth="md">
          <Typography variant="overline" sx={{ color: '#E5AF3C', fontWeight: 700, letterSpacing: '0.15em' }}>
            NASZA HISTORIA I TRADYCJA
          </Typography>
          <Typography variant="h3" sx={{ fontWeight: 800, mt: 1, mb: 1.5 }}>
            O nas — Trau Ngon Quan
          </Typography>
          <Typography variant="body1" sx={{ color: '#BFB5AC', maxWidth: 650, mx: 'auto' }}>
            Ponad dekada pielęgnowania kulinarnego dziedzictwa kuchni ze świeżego mięsa bawolego — 108 autentycznych dań pełnych naturalnej kruchości.
          </Typography>
        </Container>
      </Box>

      {/* Story Content */}
      <Container maxWidth="lg" sx={{ mt: 7 }}>
        <Grid container spacing={5} alignItems="center">
          <Grid size={{ xs: 12, md: 6 }}>
            <Box
              component="img"
              src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=900&q=80"
              alt="Restauracja Trau Ngon Quan"
              sx={{
                width: '100%',
                borderRadius: 4,
                boxShadow: '0 12px 30px rgba(0,0,0,0.12)',
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Typography variant="overline" sx={{ color: '#8B1D1D', fontWeight: 700, letterSpacing: '0.12em' }}>
              ZRODZENI Z PASJI DO TRADYCJI
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: 800, color: '#1B1614', mt: 0.5, mb: 2.5 }}>
              Zachowujemy naturalny smak świeżego mięsa bawolego
            </Typography>
            <Typography variant="body1" sx={{ color: 'text.secondary', lineHeight: 1.8, mb: 2 }}>
              Założona w 2015 roku w historycznym regionie Kinh Bac, słynącym z bogatej tradycji kulturowej i kulinarnej, restauracja Trau Ngon Quan powstała z jedną misją: serwować gościom autentyczne, wyraziste i wykwintne dania ze świeżego mięsa bawolego.
            </Typography>
            <Typography variant="body1" sx={{ color: 'text.secondary', lineHeight: 1.8, mb: 3 }}>
              Nasza filozofia <strong>„Świeżo krojonego mięsa bawolego”</strong> to bezkompromisowy standard jakości: mięso jest starannie selekcjonowane, porcjowane każdego dnia i przygotowywane, gdy włókna zachowują naturalną sprężystość. Gwarantuje to rozpływającą się w ustach kruchość i głęboki smak bez przesuszenia.
            </Typography>

            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button
                variant="contained"
                color="primary"
                onClick={() => setBookingOpen(true)}
                startIcon={<Calendar size={18} />}
                sx={{ px: 3.5, py: 1.3, fontWeight: 700 }}
              >
                Zarezerwuj stolik
              </Button>
            </Box>
          </Grid>
        </Grid>

        {/* 3 Core Values */}
        <Box sx={{ mt: 10 }}>
          <Typography variant="h4" sx={{ textAlign: 'center', fontWeight: 800, color: '#1B1614', mb: 5 }}>
            Nasze 3 kluczowe wartości
          </Typography>

          <Grid container spacing={4}>
            {[
              {
                icon: <Award size={36} color="#8B1D1D" />,
                title: 'Prawdziwa świeżość każdego dnia',
                desc: 'Gwarantujemy w 100% świeże mięso przygotowywane codziennie — stanowczo rezygnujemy z mrożenia i chemicznych zmiękczaczy.',
              },
              {
                icon: <Sparkles size={36} color="#8B1D1D" />,
                title: 'Mistrzostwo 108 receptur',
                desc: 'Najbogatsze menu dań z bawołu, łączące regionalne dziedzictwo kulinarne z nowoczesnymi technikami gotowania.',
              },
              {
                icon: <Heart size={36} color="#8B1D1D" />,
                title: 'Serdeczna gościnność',
                desc: 'Każdego gościa witamy jak rodzinę, zapewniając troskliwą obsługę i niezapomniane wrażenia kulinarne.',
              },
            ].map((v, i) => (
              <Grid size={{ xs: 12, md: 4 }} key={i}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 4,
                    height: '100%',
                    bgcolor: '#FFFFFF',
                    borderRadius: 3,
                    border: '1px solid #E8DFD5',
                    textAlign: 'center',
                  }}
                >
                  <Box
                    sx={{
                      width: 72,
                      height: 72,
                      borderRadius: '50%',
                      bgcolor: '#FBF5EE',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mx: 'auto',
                      mb: 2.5,
                    }}
                  >
                    {v.icon}
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 700, mb: 1.5, color: '#1B1614' }}>
                    {v.title}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.8 }}>
                    {v.desc}
                  </Typography>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Box>
      </Container>

      <BookingModal open={bookingOpen} onClose={() => setBookingOpen(false)} />
    </Box>
  );
}
