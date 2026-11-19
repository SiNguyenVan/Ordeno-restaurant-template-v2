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
    spaceType: 'Main Dining Hall',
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
      alert('Please provide your full name and phone number');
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
            THOUGHTFUL & DEDICATED HOSPITALITY
          </Typography>
          <Typography variant="h3" sx={{ fontWeight: 800, mt: 1, mb: 1.5 }}>
            Online Table Reservation
          </Typography>
          <Typography variant="body1" sx={{ color: '#BFB5AC', maxWidth: 650, mx: 'auto' }}>
            Book in advance to secure prime seating, expedite meal preparation, and receive an instant 10% discount on food bills.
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
                Reservation Confirmed!
              </Typography>
              <Typography variant="body1" sx={{ color: 'text.secondary', mb: 3 }}>
                Thank you <strong>{formData.name}</strong>. Trau Ngon Quan is delighted to welcome you and your guests.
              </Typography>

              <Box sx={{ bgcolor: '#FBF9F5', p: 3, borderRadius: 2, border: '1px dashed #d4a373', mb: 3, textAlign: 'left', maxWidth: 500, mx: 'auto' }}>
                <Typography variant="body1" sx={{ mb: 1 }}><strong>Reference Code:</strong> <span style={{ color: '#8B1D1D', fontWeight: 800 }}>{bookingCode}</span></Typography>
                <Typography variant="body1" sx={{ mb: 1 }}><strong>Location:</strong> {formData.branch}</Typography>
                <Typography variant="body1" sx={{ mb: 1 }}><strong>Date & Time:</strong> {formData.time} on {formData.date}</Typography>
                <Typography variant="body1" sx={{ mb: 1 }}><strong>Number of Guests:</strong> {formData.guests} Guests ({formData.spaceType})</Typography>
                {formData.note && <Typography variant="body1"><strong>Special Request:</strong> {formData.note}</Typography>}
              </Box>

              <Alert severity="success" sx={{ mb: 4, textAlign: 'left', maxWidth: 500, mx: 'auto', borderRadius: 2 }}>
                Our customer service team will call your phone <strong>{formData.phone}</strong> within 10 minutes to verify all banquet requirements.
              </Alert>

              <Button variant="contained" color="primary" onClick={() => setSubmitted(false)} size="large">
                Make Another Reservation
              </Button>
            </Box>
          ) : (
            <form onSubmit={handleSubmit}>
              <Typography variant="h5" sx={{ fontWeight: 800, color: '#8B1D1D', mb: 1 }}>
                Reservation Information
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', mb: 4 }}>
                Please fill in the form so that our team can prepare everything flawlessly for your arrival.
              </Typography>

              <Grid container spacing={3}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    required
                    label="Full Name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="John Doe"
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    required
                    label="Phone Number"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+84 9xx xxx xxx"
                  />
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <TextField
                    select
                    fullWidth
                    label="Select Restaurant Branch"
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
                    label="Dining Date"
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
                    label="Expected Arrival Time"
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
                    label="Number of Guests"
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
                    label="Preferred Ambience"
                    name="spaceType"
                    value={formData.spaceType}
                    onChange={handleChange}
                  >
                    <MenuItem value="Main Dining Hall">Main Dining Hall</MenuItem>
                    <MenuItem value="Private VIP Suite">Private VIP Suite</MenuItem>
                    <MenuItem value="Outdoor Eco Garden">Outdoor Eco Garden</MenuItem>
                  </TextField>
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    multiline
                    rows={3}
                    label="Special Requests (Birthday celebration, corporate meeting, pre-ordered set menu...)"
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
                  Confirm Table Reservation
                </Button>
              </Box>
            </form>
          )}
        </Paper>
      </Container>
    </Box>
  );
}
