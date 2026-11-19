import { useState, useEffect } from 'react';
import { Box, Container, Typography, Grid, Card, CardMedia, CardContent, Button, Chip, CircularProgress } from '@mui/material';
import { MapPin, Phone, Users, Navigation, Calendar } from 'lucide-react';
import { getStores } from '../services/storeService';
import BookingModal from '../components/BookingModal';

export default function LocationsPage() {
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState('');

  useEffect(() => {
    getStores()
      .then((stores) => {
        if (Array.isArray(stores) && stores.length > 0) {
          setBranches(stores);
          setSelectedBranch(stores[0].name);
        }
      })
      .catch((err) => {
        console.error('Failed to load stores:', err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const handleBook = (name) => {
    setSelectedBranch(name);
    setBookingOpen(true);
  };

  return (
    <Box sx={{ bgcolor: '#FBF9F5', pb: 10 }}>
      {/* Banner */}
      <Box
        sx={{
          bgcolor: '#1B1614',
          color: '#fff',
          py: 6,
          textAlign: 'center',
          borderBottom: '4px solid #8B1D1D',
          backgroundImage: `linear-gradient(rgba(23, 19, 17, 0.8), rgba(23, 19, 17, 0.9)), url('https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=1600&q=80')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <Container maxWidth="md">
          <Typography variant="overline" sx={{ color: '#E5AF3C', fontWeight: 700, letterSpacing: '0.15em' }}>
            ORDENO RESTAURANT NETWORK
          </Typography>
          <Typography variant="h3" sx={{ fontWeight: 800, mt: 1, mb: 1.5 }}>
            Our Restaurant Branches
          </Typography>
          <Typography variant="body1" sx={{ color: '#BFB5AC', maxWidth: 650, mx: 'auto' }}>
            Prime locations featuring convenient transportation, expansive car parking, and monumental dining spaces.
          </Typography>
        </Container>
      </Box>

      {/* Branches List */}
      <Container maxWidth="lg" sx={{ mt: 6 }}>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress sx={{ color: '#EE4D2D' }} />
          </Box>
        ) : branches.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <Typography variant="body1" sx={{ color: 'text.secondary' }}>
              No store locations available at this moment.
            </Typography>
          </Box>
        ) : (
          <Grid container spacing={4}>
            {branches.map((b) => {
              const fullAddress = [b.address, b.ward, b.district, b.city].filter(Boolean).join(', ');
              const storeImage = b.image || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80';
              const features = b.features || ['Air-Conditioned VIP Suites', 'Parking Available', 'Fast Counter Service'];

              return (
                <Grid size={{ xs: 12, md: 6 }} key={b.id}>
                  <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', borderRadius: 3 }}>
                    <Box sx={{ height: 240, position: 'relative' }}>
                      <CardMedia component="img" height="240" image={storeImage} alt={b.name} />
                      <Box
                        sx={{
                          position: 'absolute',
                          bottom: 12,
                          left: 12,
                          bgcolor: 'rgba(23, 19, 17, 0.85)',
                          color: '#E5AF3C',
                          px: 2,
                          py: 0.5,
                          borderRadius: 1.5,
                          fontWeight: 700,
                          fontSize: '0.85rem',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 0.8,
                        }}
                      >
                        <Users size={16} /> Open: {b.opening_time} - {b.closing_time}
                      </Box>
                    </Box>

                    <CardContent sx={{ p: 3, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                      <Typography variant="h5" sx={{ fontWeight: 800, color: '#8B1D1D', mb: 1.5 }}>
                        {b.name}
                      </Typography>

                      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, mb: 1.5 }}>
                        <MapPin size={18} color="#8B1D1D" style={{ flexShrink: 0, marginTop: 2 }} />
                        <Typography variant="body2" sx={{ color: 'text.primary', fontWeight: 500 }}>
                          {fullAddress}
                        </Typography>
                      </Box>

                      {b.phone && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                          <Phone size={18} color="#C89116" />
                          <Typography variant="body2" sx={{ fontWeight: 700, color: '#C89116' }}>
                            Branch Hotline: {b.phone}
                          </Typography>
                        </Box>
                      )}

                      <Box sx={{ mb: 3, flexGrow: 1 }}>
                        <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', display: 'block', mb: 1 }}>
                          Highlights & Facilities:
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                          {features.map((feat, idx) => (
                            <Chip key={idx} label={feat} size="small" sx={{ bgcolor: '#F5EFE6', fontWeight: 600, fontSize: '0.75rem' }} />
                          ))}
                        </Box>
                      </Box>

                      <Box sx={{ display: 'flex', gap: 1.5, pt: 2, borderTop: '1px solid #f0eae1' }}>
                        <Button
                          variant="contained"
                          color="primary"
                          fullWidth
                          onClick={() => handleBook(b.name)}
                          startIcon={<Calendar size={18} />}
                          sx={{ fontWeight: 700 }}
                        >
                          Book at this branch
                        </Button>
                        <Button
                          variant="outlined"
                          color="inherit"
                          href={`https://maps.google.com/?q=${encodeURIComponent(b.name + ' ' + fullAddress)}`}
                          target="_blank"
                          sx={{ flexShrink: 0, px: 2 }}
                        >
                          <Navigation size={18} />
                        </Button>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        )}
      </Container>

      <BookingModal open={bookingOpen} onClose={() => setBookingOpen(false)} defaultBranch={selectedBranch} />
    </Box>
  );
}
