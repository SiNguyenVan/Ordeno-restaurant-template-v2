import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  Grid,
  Typography,
  Box,
  IconButton,
  Alert,
} from '@mui/material';
import { X, Calendar, CheckCircle2 } from 'lucide-react';
import { getStores } from '../services/storeService';

export default function BookingModal({ open, onClose, defaultBranch = '' }) {
  const [branches, setBranches] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    branch: defaultBranch,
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
            branch: prev.branch || defaultBranch || stores[0].name,
          }));
        }
      })
      .catch(() => {});
  }, [defaultBranch]);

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

  const handleReset = () => {
    setSubmitted(false);
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          overflow: 'hidden',
          p: { xs: 1, sm: 2 },
        },
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 1 }}>
        <Typography variant="h5" sx={{ fontWeight: 700, color: '#8B1D1D', display: 'flex', alignItems: 'center', gap: 1 }}>
          <Calendar size={24} color="#8B1D1D" /> Rezerwacja stolika online
        </Typography>
        <IconButton onClick={onClose} size="small">
          <X size={20} />
        </IconButton>
      </Box>

      {submitted ? (
        <DialogContent sx={{ textAlign: 'center', py: 4 }}>
          <Box sx={{ display: 'inline-flex', p: 2, bgcolor: '#f4ede6', borderRadius: '50%', mb: 2 }}>
            <CheckCircle2 size={56} color="#8B1D1D" />
          </Box>
          <Typography variant="h5" sx={{ fontWeight: 700, mb: 1, color: '#8B1D1D' }}>
            Rezerwacja potwierdzona!
          </Typography>
          <Typography variant="body1" sx={{ color: 'text.secondary', mb: 2 }}>
            Dziękujemy, <strong>{formData.name}</strong>. Otrzymaliśmy szczegóły Twojej rezerwacji:
          </Typography>

          <Box sx={{ bgcolor: '#FBF9F5', p: 2.5, borderRadius: 2, border: '1px dashed #d4a373', mb: 3, textAlign: 'left' }}>
            <Typography variant="body2" sx={{ mb: 1 }}><strong>Numer rezerwacji:</strong> <span style={{ color: '#8B1D1D', fontWeight: 700 }}>{bookingCode}</span></Typography>
            <Typography variant="body2" sx={{ mb: 1 }}><strong>Lokal:</strong> {formData.branch}</Typography>
            <Typography variant="body2" sx={{ mb: 1 }}><strong>Data i godzina:</strong> {formData.time}, {formData.date}</Typography>
            <Typography variant="body2" sx={{ mb: 1 }}><strong>Liczba gości:</strong> {formData.guests} os. ({formData.spaceType})</Typography>
            {formData.note && <Typography variant="body2"><strong>Uwagi specjalne:</strong> {formData.note}</Typography>}
          </Box>

          <Alert severity="info" sx={{ mb: 3, textAlign: 'left', borderRadius: 2 }}>
            Nasz personel zadzwoni pod numer <strong>{formData.phone}</strong> w ciągu 10 minut, aby potwierdzić rezerwację stolika.
          </Alert>

          <Button variant="contained" color="primary" onClick={handleReset} fullWidth size="large">
            Gotowe i zamknij
          </Button>
        </DialogContent>
      ) : (
        <form onSubmit={handleSubmit}>
          <DialogContent sx={{ pt: 1 }}>
            <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2.5 }}>
              Zarezerwuj stolik z wyprzedzeniem, aby zagwarantować najlepsze miejsca i otrzymać 10% zniżki na dania lub urodzinową niespodziankę.
            </Typography>

            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  required
                  label="Imię i nazwisko"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  size="small"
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
                  size="small"
                  placeholder="+48 5xx xxx xxx"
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
                  size="small"
                >
                  {branches.map((b) => (
                    <MenuItem key={b.id} value={b.name}>
                      {b.name}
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
                  size="small"
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  select
                  fullWidth
                  label="Godzina przybycia"
                  name="time"
                  value={formData.time}
                  onChange={handleChange}
                  size="small"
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
                  size="small"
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
                  size="small"
                >
                  <MenuItem value="Sala główna">Sala główna</MenuItem>
                  <MenuItem value="Prywatna sala VIP">Prywatna sala VIP</MenuItem>
                  <MenuItem value="Ogródek zewnętrzny">Ogródek zewnętrzny</MenuItem>
                </TextField>
              </Grid>

              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  multiline
                  rows={2}
                  label="Uwagi specjalne (dekoracja urodzinowa, faktura, wcześniejsze zamówienie...)"
                  name="note"
                  value={formData.note}
                  onChange={handleChange}
                  size="small"
                />
              </Grid>
            </Grid>
          </DialogContent>

          <DialogActions sx={{ px: 3, pb: 2.5, pt: 1 }}>
            <Button onClick={onClose} variant="outlined" color="inherit">
              Anuluj
            </Button>
            <Button type="submit" variant="contained" color="primary" sx={{ px: 4 }}>
              Potwierdź rezerwację
            </Button>
          </DialogActions>
        </form>
      )}
    </Dialog>
  );
}
