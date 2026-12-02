import { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Grid,
  TextField,
  MenuItem,
  Button,
  Alert,
} from '@mui/material';
import { CheckCircle2 } from 'lucide-react';
import { getStores } from '../services/storeService';

export default function BookingPage() {
  const [branches, setBranches] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    branch: '',
    date: new Date().toISOString().split('T')[0],
    time: '18:30',
    guests: '4',
    spaceType: 'Sala główna',
    note: '',
  });

  useEffect(() => {
    getStores()
      .then((stores) => {
        if (Array.isArray(stores) && stores.length > 0) {
          setBranches(stores);
          setFormData((prev) => ({
            ...prev,
            branch: prev.branch || stores[0].name,
          }));
        }
      })
      .catch(() => {});
  }, []);

  const [submitted, setSubmitted] = useState(false);
  const [bookingCode, setBookingCode] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) {
      alert('Podaj swoje imię i nazwisko oraz numer telefonu');
      return;
    }
    const code = 'TNQ-' + Math.floor(100000 + Math.random() * 900000);
    setBookingCode(code);
    setSubmitted(true);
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
          backgroundImage: `linear-gradient(rgba(23, 19, 17, 0.8), rgba(23, 19, 17, 0.9)), url('https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1600&q=80')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <Container maxWidth="md">
          <Typography variant="overline" sx={{ color: '#E5AF3C', fontWeight: 700, letterSpacing: '0.15em' }}>
            TROSKLIWA I PROFESJONALNA GOŚCINNOŚĆ
          </Typography>
          <Typography variant="h3" sx={{ fontWeight: 800, mt: 1, mb: 1.5 }}>
            Rezerwacja stolika online
          </Typography>
          <Typography variant="body1" sx={{ color: '#BFB5AC', maxWidth: 650, mx: 'auto' }}>
            Zarezerwuj z wyprzedzeniem, aby zapewnić sobie najlepsze miejsca, sprawną obsługę i natychmiastowy rabat 10% na rachunek za jedzenie.
          </Typography>
        </Container>
      </Box>

      {/* Booking Form and Info */}
      <Container maxWidth="md" sx={{ mt: 6 }}>
        <Paper elevation={2} sx={{ p: { xs: 3, md: 5 }, borderRadius: 3, border: '1px solid #E8DFD5' }}>
          {submitted ? (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Box sx={{ display: 'inline-flex', p: 2, bgcolor: '#f4ede6', borderRadius: '50%', mb: 2 }}>
                <CheckCircle2 size={64} color="#8B1D1D" />
              </Box>
              <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, color: '#8B1D1D' }}>
                Rezerwacja potwierdzona!
              </Typography>
              <Typography variant="body1" sx={{ color: 'text.secondary', mb: 3 }}>
                Dziękujemy, <strong>{formData.name}</strong>. Trau Ngon Quan z przyjemnością ugości Ciebie i Twoich bliskich.
              </Typography>

              <Box sx={{ bgcolor: '#FBF9F5', p: 3, borderRadius: 2, border: '1px dashed #d4a373', mb: 3, textAlign: 'left', maxWidth: 500, mx: 'auto' }}>
                <Typography variant="body1" sx={{ mb: 1 }}><strong>Numer rezerwacji:</strong> <span style={{ color: '#8B1D1D', fontWeight: 800 }}>{bookingCode}</span></Typography>
                <Typography variant="body1" sx={{ mb: 1 }}><strong>Lokal:</strong> {formData.branch}</Typography>
                <Typography variant="body1" sx={{ mb: 1 }}><strong>Data i godzina:</strong> {formData.time}, {formData.date}</Typography>
                <Typography variant="body1" sx={{ mb: 1 }}><strong>Liczba gości:</strong> {formData.guests} osób ({formData.spaceType})</Typography>
                {formData.note && <Typography variant="body1"><strong>Specjalne życzenia:</strong> {formData.note}</Typography>}
              </Box>

              <Alert severity="success" sx={{ mb: 4, textAlign: 'left', maxWidth: 500, mx: 'auto', borderRadius: 2 }}>
                Nasz zespół obsługi klienta skontaktuje się pod numerem <strong>{formData.phone}</strong> w ciągu 10 minut, aby potwierdzić szczegóły rezerwacji.
              </Alert>

              <Button variant="contained" color="primary" onClick={() => setSubmitted(false)} size="large">
                Złóż kolejną rezerwację
              </Button>
            </Box>
          ) : (
            <form onSubmit={handleSubmit}>
              <Typography variant="h5" sx={{ fontWeight: 800, color: '#8B1D1D', mb: 1 }}>
                Dane rezerwacji
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', mb: 4 }}>
                Wypełnij formularz, aby nasz zespół mógł perfekcyjnie przygotować wszystko na Twoje przybycie.
              </Typography>

              <Grid container spacing={3}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    required
                    label="Imię i nazwisko"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Jan Kowalski"
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    required
                    label="Numer telefonu"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+48 123 456 789"
                  />
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <TextField
                    select
                    fullWidth
                    label="Wybierz lokal restauracji"
                    name="branch"
                    value={formData.branch}
                    onChange={handleChange}
                  >
                    {branches.map((b) => (
                      <MenuItem key={b.id} value={b.name}>
                        {b.name}{b.district ? ` - ${b.district}, ${b.city}` : ''}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    type="date"
                    label="Data wizyty"
                    name="date"
                    value={formData.date}
                    onChange={handleChange}
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    select
                    fullWidth
                    label="Planowana godzina przybycia"
                    name="time"
                    value={formData.time}
                    onChange={handleChange}
                  >
                    {['10:30', '11:00', '11:30', '12:00', '12:30', '13:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30'].map((t) => (
                      <MenuItem key={t} value={t}>
                        {t}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Liczba gości"
                    name="guests"
                    value={formData.guests}
                    onChange={handleChange}
                    inputProps={{ min: 1, max: 200 }}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    select
                    fullWidth
                    label="Preferowana strefa"
                    name="spaceType"
                    value={formData.spaceType}
                    onChange={handleChange}
                  >
                    <MenuItem value="Sala główna">Sala główna</MenuItem>
                    <MenuItem value="Prywatny pokój VIP">Prywatny pokój VIP</MenuItem>
                    <MenuItem value="Ogród letni">Ogród letni</MenuItem>
                  </TextField>
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    multiline
                    rows={3}
                    label="Specjalne życzenia (urodziny, spotkanie firmowe, wcześniejszy wybór menu...)"
                    name="note"
                    value={formData.note}
                    onChange={handleChange}
                  />
                </Grid>
              </Grid>

              <Box sx={{ mt: 4, textAlign: 'center' }}>
                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                  size="large"
                  sx={{ px: 5, py: 1.5, fontSize: '1.05rem', fontWeight: 700 }}
                >
                  Potwierdź rezerwację stolika
                </Button>
              </Box>
            </form>
          )}
        </Paper>
      </Container>
    </Box>
  );
}
