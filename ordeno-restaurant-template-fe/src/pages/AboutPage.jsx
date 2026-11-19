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
            OUR HERITAGE STORY
          </Typography>
          <Typography variant="h3" sx={{ fontWeight: 800, mt: 1, mb: 1.5 }}>
            About Trau Ngon Quan
          </Typography>
          <Typography variant="body1" sx={{ color: '#BFB5AC', maxWidth: 650, mx: 'auto' }}>
            Over a decade of honoring the culinary heritage of fresh water buffalo cuisine with 108 authentic dishes full of natural tenderness.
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
              alt="Trau Ngon Quan Restaurant"
              sx={{
                width: '100%',
                borderRadius: 4,
                boxShadow: '0 12px 30px rgba(0,0,0,0.12)',
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Typography variant="overline" sx={{ color: '#8B1D1D', fontWeight: 700, letterSpacing: '0.12em' }}>
              BORN FROM PASSION FOR TRADITION
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: 800, color: '#1B1614', mt: 0.5, mb: 2.5 }}>
              Preserving the Pure Sweetness of Fresh Buffalo Meat
            </Typography>
            <Typography variant="body1" sx={{ color: 'text.secondary', lineHeight: 1.8, mb: 2 }}>
              Founded in 2015 in the ancient land of Kinh Bac, renowned for its rich cultural and culinary tradition, Trau Ngon Quan was established with a singular mission: to bring diners authentic, flavorful, and elevated dishes crafted from fresh water buffalo.
            </Typography>
            <Typography variant="body1" sx={{ color: 'text.secondary', lineHeight: 1.8, mb: 3 }}>
              The core concept of <strong>"Fresh-Cut Buffalo Meat"</strong> is our uncompromising quality benchmark: meat is strictly selected, butchered daily, and cooked while the muscle fibers retain their natural elasticity. This guarantees a melt-in-your-mouth tenderness, deep savory sweetness, without any dry or tough texture.
            </Typography>

            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button
                variant="contained"
                color="primary"
                onClick={() => setBookingOpen(true)}
                startIcon={<Calendar size={18} />}
                sx={{ px: 3.5, py: 1.3, fontWeight: 700 }}
              >
                Reserve Your Experience
              </Button>
            </Box>
          </Grid>
        </Grid>

        {/* 3 Core Values */}
        <Box sx={{ mt: 10 }}>
          <Typography variant="h4" sx={{ textAlign: 'center', fontWeight: 800, color: '#1B1614', mb: 5 }}>
            Our 3 Core Values
          </Typography>

          <Grid container spacing={4}>
            {[
              {
                icon: <Award size={36} color="#8B1D1D" />,
                title: 'Genuine Freshness Daily',
                desc: 'Committed to 100% freshly sourced meat prepared daily, saying strictly no to frozen preservation or chemical tenderizers.',
              },
              {
                icon: <Sparkles size={36} color="#8B1D1D" />,
                title: 'Mastery of 108 Recipes',
                desc: 'The most comprehensive buffalo menu in Vietnam, blending regional culinary heritage with contemporary cooking techniques.',
              },
              {
                icon: <Heart size={36} color="#8B1D1D" />,
                title: 'Heartfelt Hospitality',
                desc: 'Every guest is welcomed as family, treated to thoughtful care, attentive service, and an unforgettable dining experience.',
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
