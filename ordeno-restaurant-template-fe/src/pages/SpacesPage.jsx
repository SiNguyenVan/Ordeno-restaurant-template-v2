import { useState } from 'react';
import { Box, Container, Typography, Grid, Button, Chip, Paper } from '@mui/material';
import { Calendar, CheckCircle } from 'lucide-react';
import { spacesList as spaces } from '../config/restaurantConfig';
import BookingModal from '../components/BookingModal';

export default function SpacesPage() {
  const [bookingOpen, setBookingOpen] = useState(false);

  return (
    <Box sx={{ bgcolor: '#FBF9F5', pb: 10 }}>
      {/* Header Banner */}
      <Box
        sx={{
          bgcolor: '#1B1614',
          color: '#fff',
          py: 6,
          textAlign: 'center',
          borderBottom: '4px solid #8B1D1D',
          backgroundImage: `linear-gradient(rgba(23, 19, 17, 0.8), rgba(23, 19, 17, 0.9)), url('https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1600&q=80')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <Container maxWidth="md">
          <Typography variant="overline" sx={{ color: '#E5AF3C', fontWeight: 700, letterSpacing: '0.15em' }}>
            GRAND MULTI-ACRE ARCHITECTURE
          </Typography>
          <Typography variant="h3" sx={{ fontWeight: 800, mt: 1, mb: 1.5 }}>
            Banquets, Event Spaces & VIP Suites
          </Typography>
          <Typography variant="body1" sx={{ color: '#BFB5AC', maxWidth: 650, mx: 'auto' }}>
            A harmonious fusion of traditional Kinh Bac cultural motifs and modern luxury, catering to everything from intimate family gatherings to 1,500-guest grand events.
          </Typography>
        </Container>
      </Box>

      {/* Main Spaces */}
      <Container maxWidth="lg" sx={{ mt: 6 }}>
        <Grid container spacing={4}>
          {spaces.map((sp, idx) => (
            <Grid size={{ xs: 12 }} key={sp.id}>
              <Paper
                elevation={1}
                sx={{
                  borderRadius: 3,
                  overflow: 'hidden',
                  border: '1px solid #E8DFD5',
                  bgcolor: '#FFFFFF',
                }}
              >
                <Grid container>
                  <Grid size={{ xs: 12, md: 6 }} sx={{ order: { xs: 1, md: idx % 2 === 0 ? 1 : 2 } }}>
                    <Box sx={{ height: { xs: 260, md: '100%' }, minHeight: { md: 360 } }}>
                      <img
                        src={sp.image}
                        alt={sp.title}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </Box>
                  </Grid>

                  <Grid size={{ xs: 12, md: 6 }} sx={{ order: { xs: 2, md: idx % 2 === 0 ? 2 : 1 } }}>
                    <Box sx={{ p: { xs: 3, md: 5 }, display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'center' }}>
                      <Chip
                        label={sp.capacity}
                        sx={{
                          alignSelf: 'flex-start',
                          mb: 2,
                          bgcolor: 'rgba(139, 29, 29, 0.1)',
                          color: '#8B1D1D',
                          fontWeight: 700,
                        }}
                      />
                      <Typography variant="h4" sx={{ fontWeight: 800, color: '#1B1614', mb: 2 }}>
                        {sp.title}
                      </Typography>
                      <Typography variant="body1" sx={{ color: 'text.secondary', lineHeight: 1.8, mb: 3 }}>
                        {sp.description}
                      </Typography>

                      <Box sx={{ mb: 3.5 }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#8B1D1D', mb: 1 }}>
                          Included Amenities:
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                          {[
                            'Dual-zone climate control',
                            'Professional sound & karaoke setup',
                            'Custom themed party decoration',
                            'Dedicated private service staff',
                          ].map((feat, i) => (
                            <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                              <CheckCircle size={16} color="#8B1D1D" />
                              <Typography variant="caption" sx={{ fontWeight: 600 }}>{feat}</Typography>
                            </Box>
                          ))}
                        </Box>
                      </Box>

                      <Button
                        variant="contained"
                        color="primary"
                        onClick={() => setBookingOpen(true)}
                        startIcon={<Calendar size={18} />}
                        sx={{ alignSelf: 'flex-start', px: 3, py: 1.2, fontWeight: 700 }}
                      >
                        Book This Space
                      </Button>
                    </Box>
                  </Grid>
                </Grid>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Container>

      <BookingModal open={bookingOpen} onClose={() => setBookingOpen(false)} />
    </Box>
  );
}
