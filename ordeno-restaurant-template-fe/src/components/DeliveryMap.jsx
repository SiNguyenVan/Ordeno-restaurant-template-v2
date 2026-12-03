import { useEffect, useState, useCallback, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import {
  Box,
  Button,
  Typography,
  CircularProgress,
  TextField,
  List,
  ListItemButton,
  ListItemText,
} from '@mui/material';
import { LocateFixed, MapPin, Check, Search } from 'lucide-react';

// Fix default Leaflet marker icon paths in Vite builds
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const DEFAULT_CENTER = [52.237049, 21.017532]; // Warsaw, Poland

const restaurantMarkerIcon = L.divIcon({
  className: 'ordeno-restaurant-pin',
  html: `<div style="width:32px;height:32px;border-radius:50% 50% 50% 0;background:#EE4D2D;border:3px solid #FFF;box-shadow:0 3px 8px rgba(0,0,0,0.35);transform:rotate(-45deg);display:flex;align-items:center;justify-content:center;"><div style="width:10px;height:10px;border-radius:50%;background:#FFF;transform:rotate(45deg);"></div></div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32],
});

function RecenterMap({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, map.getZoom(), { animate: true });
    }
  }, [center, map]);
  return null;
}

function MapClickHandler({ onMapClick }) {
  useMapEvents({
    click(e) {
      onMapClick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

async function reverseGeocode(lat, lng) {
  const res = await fetch(
    `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&accept-language=en`
  );
  if (!res.ok) throw new Error('Reverse geocode failed');
  const data = await res.json();
  return data.display_name || `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
}

async function searchPlaces(query, limit = 5) {
  const res = await fetch(
    `https://nominatim.openstreetmap.org/search?format=json&limit=${limit}&accept-language=en&q=${encodeURIComponent(query)}`
  );
  if (!res.ok) throw new Error('Geocode failed');
  const data = await res.json();
  if (!Array.isArray(data)) return [];
  return data.map((item) => ({
    lat: parseFloat(item.lat),
    lng: parseFloat(item.lon),
    address: item.display_name,
  }));
}

async function forwardGeocode(query) {
  const results = await searchPlaces(query, 1);
  return results[0] || null;
}

function parseCoords(coords) {
  if (!coords) return null;
  if (Array.isArray(coords) && coords.length === 2) {
    const lat = Number(coords[0]);
    const lng = Number(coords[1]);
    return Number.isFinite(lat) && Number.isFinite(lng) ? [lat, lng] : null;
  }
  if (typeof coords === 'object') {
    const lat = Number(coords.lat);
    const lng = Number(coords.long ?? coords.lng);
    return Number.isFinite(lat) && Number.isFinite(lng) ? [lat, lng] : null;
  }
  return null;
}

export default function DeliveryMap({
  address = '',
  initialPosition = null,
  restaurantPosition = null,
  restaurantName = 'Restauracja',
  restaurantAddress = '',
  onSelect,
  height = 360,
  readOnly = false,
  popupTitle = 'Wybrana lokalizacja',
}) {
  const parsedInitial = parseCoords(initialPosition);
  const parsedRestaurant = parseCoords(restaurantPosition);
  const [pickedPosition, setPickedPosition] = useState(null);
  const [label, setLabel] = useState('');
  const [loading, setLoading] = useState(false);
  const [hasPendingPin, setHasPendingPin] = useState(false);
  const [geoError, setGeoError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);

  const position = pickedPosition || parsedInitial || parsedRestaurant || DEFAULT_CENTER;
  const displayLabel = label || address || 'Kliknij na mapie, aby postawić pinezkę';

  const confirmLocation = useCallback(
    async (lat, lng) => {
      setGeoError('');
      setPickedPosition([lat, lng]);
      setLoading(true);
      try {
        const resolved = await reverseGeocode(lat, lng);
        setLabel(resolved);
        setHasPendingPin(false);
        onSelect?.({ lat, lng, address: resolved });
      } catch {
        const fallback = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
        setLabel(fallback);
        setHasPendingPin(false);
        onSelect?.({ lat, lng, address: fallback });
      } finally {
        setLoading(false);
      }
    },
    [onSelect]
  );

  // Clicking on the map only places the marker without calling reverse geocode
  const handleMapClick = useCallback((lat, lng) => {
    setGeoError('');
    setPickedPosition([lat, lng]);
    setHasPendingPin(true);
    setLabel(`${lat.toFixed(5)}, ${lng.toFixed(5)} (kliknij „Potwierdź lokalizację” lub przeciągnij pinezkę)`);
  }, []);

  const markerEventHandlers = useMemo(
    () =>
      readOnly
        ? undefined
        : {
            dragend(e) {
              const { lat, lng } = e.target.getLatLng();
              confirmLocation(lat, lng);
            },
          },
    [readOnly, confirmLocation]
  );

  const handleUseCurrentLocation = () => {
    if (!window.isSecureContext) {
      setGeoError('Geolokalizacja wymaga połączenia HTTPS lub localhost.');
      return;
    }
    if (!navigator.geolocation) {
      setGeoError('Twoja przeglądarka nie obsługuje geolokalizacji.');
      return;
    }
    setGeoError('');
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoError('');
        confirmLocation(pos.coords.latitude, pos.coords.longitude);
      },
      (err) => {
        if (err.code === 1) {
          setLoading(false);
          setGeoError('Odmówiono dostępu do lokalizacji. Zezwól na dostęp do lokalizacji.');
          return;
        }
        // Retry once with lower accuracy for desktop browsers without GPS
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            setGeoError('');
            confirmLocation(pos.coords.latitude, pos.coords.longitude);
          },
          () => {
            setLoading(false);
            setGeoError('Nie udało się pobrać Twojej bieżącej lokalizacji.');
          },
          { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 }
        );
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleSearchAddress = async () => {
    const query = searchQuery.trim();
    if (!query) return;
    setGeoError('');
    setLoading(true);
    try {
      const results = await searchPlaces(query, 5);
      if (results.length === 0) {
        setSearchResults([]);
        setGeoError('Nie znaleziono pasującego adresu. Spróbuj innego słowa kluczowego.');
      } else if (results.length === 1) {
        const match = results[0];
        setSearchResults([]);
        setPickedPosition([match.lat, match.lng]);
        setLabel(match.address);
        setHasPendingPin(false);
        onSelect?.(match);
      } else {
        setSearchResults(results);
      }
    } catch {
      setGeoError('Nie udało się wyszukać adresu. Spróbuj ponownie.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectSearchResult = (item) => {
    setSearchResults([]);
    setGeoError('');
    setPickedPosition([item.lat, item.lng]);
    setLabel(item.address);
    setHasPendingPin(false);
    onSelect?.(item);
  };

  // In read-only (store pickup) mode, geocode the store address once
  useEffect(() => {
    if (!readOnly || !address?.trim()) return;
    let cancelled = false;
    forwardGeocode(address.trim())
      .then((result) => {
        if (!cancelled && result) {
          setPickedPosition([result.lat, result.lng]);
          setLabel(address.trim());
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [readOnly, address]);

  return (
    <Box
      sx={{
        border: '1px solid #ECEEF1',
        borderRadius: 2,
        overflow: 'hidden',
        bgcolor: '#FFF',
      }}
    >
      <Box
        sx={{
          px: 1.5,
          py: 1,
          bgcolor: '#FAFAFA',
          borderBottom: '1px solid #ECEEF1',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 1,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, minWidth: 0, flex: '1 1 200px' }}>
          <MapPin size={16} color="#EE4D2D" style={{ flexShrink: 0 }} />
          <Typography variant="caption" sx={{ fontWeight: 700, color: '#1F2226', lineHeight: 1.3 }}>
            {readOnly
              ? 'Lokalizacja lokalu'
              : hasPendingPin
                ? 'Pinezka postawiona — kliknij „Potwierdź lokalizację” lub przeciągnij pinezkę'
                : 'Kliknij na mapę lub przeciągnij pinezkę, aby wybrać adres dostawy'}
          </Typography>
          {loading && <CircularProgress size={14} sx={{ color: '#EE4D2D', ml: 0.5, flexShrink: 0 }} />}
        </Box>

        {!readOnly && (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            <Button
              size="small"
              variant="outlined"
              startIcon={<LocateFixed size={14} />}
              onClick={handleUseCurrentLocation}
              disabled={loading}
              sx={{ textTransform: 'none', fontSize: '0.75rem', py: 0.25 }}
            >
              Moja lokalizacja
            </Button>
            <Button
              size="small"
              variant={hasPendingPin ? 'contained' : 'outlined'}
              color="primary"
              startIcon={<Check size={14} />}
              onClick={() => confirmLocation(position[0], position[1])}
              disabled={loading}
              sx={{
                textTransform: 'none',
                fontSize: '0.75rem',
                py: 0.25,
                fontWeight: 700,
              }}
            >
              Potwierdź lokalizację
            </Button>
          </Box>
        )}
      </Box>

      {!readOnly && (
        <Box
          sx={{
            px: 1.5,
            py: 1,
            bgcolor: '#FFF',
            borderBottom: '1px solid #ECEEF1',
          }}
        >
          <Box sx={{ display: 'flex', gap: 1 }}>
            <TextField
              fullWidth
              size="small"
              placeholder="Wyszukaj adres lub nazwę miejsca..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleSearchAddress();
                }
              }}
              disabled={loading}
            />
            <Button
              type="button"
              size="small"
              variant="contained"
              startIcon={<Search size={14} />}
              onClick={handleSearchAddress}
              disabled={loading || !searchQuery.trim()}
              sx={{
                flexShrink: 0,
                textTransform: 'none',
                fontWeight: 700,
                bgcolor: '#EE4D2D',
                '&:hover': { bgcolor: '#D73211' },
              }}
            >
              Szukaj
            </Button>
          </Box>

          {searchResults.length > 0 && (
            <List
              dense
              disablePadding
              sx={{
                mt: 1,
                maxHeight: 160,
                overflowY: 'auto',
                border: '1px solid #ECEEF1',
                borderRadius: 1.5,
                bgcolor: '#FAFAFA',
              }}
            >
              {searchResults.map((item, idx) => (
                <ListItemButton
                  key={`${item.lat}-${item.lng}-${idx}`}
                  onClick={() => handleSelectSearchResult(item)}
                  sx={{
                    py: 0.75,
                    borderBottom: idx < searchResults.length - 1 ? '1px solid #ECEEF1' : 'none',
                  }}
                >
                  <ListItemText
                    primary={
                      <Typography variant="caption" sx={{ fontWeight: 600, color: '#1F2226' }}>
                        {item.address}
                      </Typography>
                    }
                  />
                </ListItemButton>
              ))}
            </List>
          )}
        </Box>
      )}

      {geoError && (
        <Box sx={{ px: 1.5, py: 0.75, bgcolor: '#FFF5F2', borderBottom: '1px solid #ECEEF1' }}>
          <Typography variant="caption" sx={{ color: '#D32F2F', fontWeight: 600 }}>
            {geoError}
          </Typography>
        </Box>
      )}

      <Box sx={{ width: '100%', height }}>
        <MapContainer
          center={position}
          zoom={15}
          scrollWheelZoom={true}
          style={{ width: '100%', height: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <RecenterMap center={position} />
          {!readOnly && <MapClickHandler onMapClick={handleMapClick} />}
          {parsedRestaurant && !readOnly && (
            <Marker position={parsedRestaurant} icon={restaurantMarkerIcon}>
              <Popup>
                <strong>{restaurantName}</strong>
                {restaurantAddress ? (
                  <>
                    <br />
                    {restaurantAddress}
                  </>
                ) : null}
              </Popup>
            </Marker>
          )}
          <Marker
            position={position}
            draggable={!readOnly}
            eventHandlers={markerEventHandlers}
          >
            <Popup>
              <strong>{popupTitle}</strong>
              <br />
              {displayLabel}
            </Popup>
          </Marker>
        </MapContainer>
      </Box>
    </Box>
  );
}
