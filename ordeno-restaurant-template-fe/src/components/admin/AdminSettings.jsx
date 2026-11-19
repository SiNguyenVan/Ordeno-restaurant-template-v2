import { useState, useEffect, useCallback, useMemo } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Box,
  Paper,
  Typography,
  Grid,
  TextField,
  Button,
  Switch,
  FormControlLabel,
  Chip,
  InputAdornment,
  CircularProgress,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tooltip,
} from '@mui/material';
import {
  Save,
  Store,
  MapPin,
  Clock,
  Bike,
  Plus,
  Edit2,
  Trash2,
  SlidersHorizontal,
  Search,
  RefreshCw,
  KeyRound,
  AlertTriangle,
} from 'lucide-react';
import {
  settingSchema,
  createSettingItemSchema,
  updateSettingItemSchema,
  defaultSettingItemValues,
} from '../../schemas';
import {
  getAdminSettings,
  updateAdminSettings,
  getAdminSettingRows,
  createSetting,
  updateSettingById,
  deleteSettingById,
} from '../../services/settingService';
const formatVND = (amount) =>
  new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(Number(amount || 0)) + ' PLN';
import { useSettings } from '../../context/SettingsContext';
import DeliveryMap from '../DeliveryMap';

/**
 * Modal Dialog for Creating or Editing an individual Key-Value Setting
 * Validated via React Hook Form + Zod Resolver
 */
function SettingItemModal({ open, onClose, setting, onSuccess, onShowToast }) {
  const isEdit = Boolean(setting);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(isEdit ? updateSettingItemSchema : createSettingItemSchema),
    defaultValues: defaultSettingItemValues,
  });

  useEffect(() => {
    if (open) {
      if (setting) {
        reset({
          key: setting.key || '',
          value: setting.value !== null && setting.value !== undefined ? String(setting.value) : '',
          group_name: setting.group_name || 'general',
          description: setting.description || '',
        });
      } else {
        reset(defaultSettingItemValues);
      }
    }
  }, [open, setting, reset]);

  const onFormSubmit = async (formData) => {
    try {
      if (isEdit) {
        await updateSettingById(setting.id, {
          value: formData.value,
          group_name: formData.group_name?.trim() || 'general',
          description: formData.description?.trim() || null,
        });
        if (onShowToast) onShowToast(`Setting "${setting.key}" updated successfully!`, 'success');
      } else {
        await createSetting({
          key: formData.key.trim().toLowerCase(),
          value: formData.value,
          group_name: formData.group_name?.trim() || 'general',
          description: formData.description?.trim() || null,
        });
        if (onShowToast) onShowToast(`Setting "${formData.key}" created successfully!`, 'success');
      }
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      console.error('Failed to save setting item:', err);
      const msg = typeof err === 'string' ? err : err?.response?.data?.message || err?.message || 'Failed to save setting';
      if (onShowToast) onShowToast(msg, 'error');
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3, p: 1 } }}>
      <DialogTitle sx={{ fontWeight: 800, color: '#1F2226', pb: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <KeyRound size={22} color="#EE4D2D" />
          <Typography variant="h6" sx={{ fontWeight: 800 }}>
            {isEdit ? `Edit Setting: ${setting?.key}` : 'Add New Configuration Key'}
          </Typography>
        </Box>
        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.5 }}>
          {isEdit
            ? 'Modify setting value, group category or description'
            : 'Register a new key-value parameter into the database'}
        </Typography>
      </DialogTitle>

      <Box component="form" onSubmit={handleSubmit(onFormSubmit)}>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 1 }}>
          <TextField
            label="Setting Key"
            required={!isEdit}
            disabled={isEdit}
            fullWidth
            size="small"
            placeholder="e.g. loyalty_points_rate, banner_url"
            {...register('key')}
            error={Boolean(errors.key)}
            helperText={
              errors.key?.message ||
              (isEdit
                ? 'Setting key is immutable once created'
                : 'Lowercase letters, numbers, underscores (_), dashes (-), and dots (.)')
            }
          />

          <TextField
            label="Group Name"
            fullWidth
            size="small"
            placeholder="general, delivery, kitchen, storefront, etc."
            {...register('group_name')}
            error={Boolean(errors.group_name)}
            helperText={errors.group_name?.message || 'Logical grouping used for organization and filtering'}
          />

          <TextField
            label="Setting Value"
            required
            fullWidth
            multiline
            minRows={2}
            maxRows={6}
            size="small"
            placeholder="Value of the configuration parameter"
            {...register('value')}
            error={Boolean(errors.value)}
            helperText={errors.value?.message || 'Stored in DB and validated via Zod'}
          />

          <TextField
            label="Description / Purpose"
            fullWidth
            multiline
            minRows={2}
            size="small"
            placeholder="Explain what this configuration controls..."
            {...register('description')}
            error={Boolean(errors.description)}
            helperText={errors.description?.message}
          />
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose} disabled={isSubmitting} sx={{ color: 'text.secondary', fontWeight: 600 }}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={isSubmitting}
            startIcon={isSubmitting ? <CircularProgress size={18} color="inherit" /> : <Save size={18} />}
            sx={{
              bgcolor: '#EE4D2D',
              fontWeight: 700,
              px: 3,
              '&:hover': { bgcolor: '#D73211' },
            }}
          >
            {isSubmitting ? 'Saving...' : isEdit ? 'Update Setting' : 'Create Setting'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}

export default function AdminSettings({ onShowToast }) {
  const { refreshSettings } = useSettings();
  const [currentTab, setCurrentTab] = useState(0);
  const [loading, setLoading] = useState(true);

  // Key-Value rows state
  const [settingRows, setSettingRows] = useState([]);
  const [rowsLoading, setRowsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGroup, setSelectedGroup] = useState('ALL');

  // Modal Dialog states
  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [selectedSetting, setSelectedSetting] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [settingToDelete, setSettingToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Storefront & Operations Form
  const {
    register,
    handleSubmit,
    control,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(settingSchema),
    defaultValues: {
      restaurant_name: '',
      slogan: '',
      hotline: '',
      email: '',
      address: '',
      restaurant_address: '',
      default_delivery_fee: 0,
      free_ship_threshold: 0,
      estimated_time: '',
      opening_time: '',
      closing_time: '',
      operating_hours: '',
      is_open: true,
      auto_accept_orders: false,
      kitchen_rush_mode: false,
      sound_notifications: false,
    },
  });

  const isOpen = watch('is_open');
  const defaultDeliveryFee = watch('default_delivery_fee');
  const freeShipThreshold = watch('free_ship_threshold');
  const watchedAddress = watch('address');
  const watchedRestaurantCoords = watch('restaurant_address');

  const parsedRestaurantCoords = useMemo(() => {
    if (!watchedRestaurantCoords) return null;
    try {
      const parsed =
        typeof watchedRestaurantCoords === 'string'
          ? JSON.parse(watchedRestaurantCoords)
          : watchedRestaurantCoords;
      if (parsed && typeof parsed.lat === 'number' && typeof (parsed.long ?? parsed.lng) === 'number') {
        return { lat: parsed.lat, long: parsed.long ?? parsed.lng };
      }
    } catch {
      return null;
    }
    return null;
  }, [watchedRestaurantCoords]);

  // Load live settings directly from Backend API (no fallback)
  const fetchSettings = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getAdminSettings();
      if (data) {
        reset({
          restaurant_name: data.restaurant_name ?? '',
          slogan: data.slogan ?? '',
          hotline: data.hotline ?? '',
          email: data.email ?? '',
          address: data.address ?? '',
          restaurant_address:
            typeof data.restaurant_address === 'string'
              ? data.restaurant_address
              : data.restaurant_address
                ? JSON.stringify(data.restaurant_address)
                : '',
          default_delivery_fee: data.default_delivery_fee !== undefined ? data.default_delivery_fee : 0,
          free_ship_threshold: data.free_ship_threshold !== undefined ? data.free_ship_threshold : 0,
          estimated_time: data.estimated_time ?? '',
          opening_time: data.opening_time ?? '',
          closing_time: data.closing_time ?? '',
          operating_hours: data.operating_hours ?? '',
          is_open: Boolean(data.is_open),
          auto_accept_orders: Boolean(data.auto_accept_orders),
          kitchen_rush_mode: Boolean(data.kitchen_rush_mode),
          sound_notifications: Boolean(data.sound_notifications),
        });
      }
    } catch (err) {
      console.error('Failed to load settings:', err);
      if (onShowToast) {
        onShowToast('Could not load settings from server', 'error');
      }
    } finally {
      setLoading(false);
    }
  }, [reset, onShowToast]);

  // Load Key-Value rows from Backend API
  const fetchRows = useCallback(async () => {
    try {
      setRowsLoading(true);
      const rows = await getAdminSettingRows();
      if (Array.isArray(rows)) {
        setSettingRows(rows);
      }
    } catch (err) {
      console.error('Failed to load setting rows:', err);
      if (onShowToast) {
        onShowToast('Could not load setting rows from server', 'error');
      }
    } finally {
      setRowsLoading(false);
    }
  }, [onShowToast]);

  useEffect(() => {
    fetchSettings();
    fetchRows();
  }, [fetchSettings, fetchRows]);

  // Save Storefront Profile Form
  const onSubmitProfile = async (formData) => {
    try {
      const updated = await updateAdminSettings(formData);
      if (updated) {
        reset(formData);
        fetchRows(); // sync rows tab
        refreshSettings(); // sync global SettingsContext
        if (onShowToast) {
          onShowToast('Restaurant settings successfully saved & synced!', 'success');
        }
      }
    } catch (err) {
      console.error('Failed to update settings:', err);
      const msg = typeof err === 'string' ? err : err?.response?.data?.message || err?.message || 'Failed to save settings';
      if (onShowToast) {
        onShowToast(msg, 'error');
      }
    }
  };

  // Open Add Dialog
  const handleOpenAdd = () => {
    setSelectedSetting(null);
    setItemModalOpen(true);
  };

  // Open Edit Dialog
  const handleOpenEdit = (setting) => {
    setSelectedSetting(setting);
    setItemModalOpen(true);
  };

  // Open Delete Confirmation
  const handleOpenDelete = (setting) => {
    setSettingToDelete(setting);
    setDeleteDialogOpen(true);
  };

  // Confirm Delete
  const handleConfirmDelete = async () => {
    if (!settingToDelete) return;
    try {
      setDeleting(true);
      await deleteSettingById(settingToDelete.id);
      if (onShowToast) {
        onShowToast(`Setting "${settingToDelete.key}" deleted successfully!`, 'success');
      }
      setDeleteDialogOpen(false);
      setSettingToDelete(null);
      fetchRows();
      fetchSettings();
    } catch (err) {
      console.error('Failed to delete setting:', err);
      const msg = typeof err === 'string' ? err : err?.response?.data?.message || err?.message || 'Failed to delete setting';
      if (onShowToast) onShowToast(msg, 'error');
    } finally {
      setDeleting(false);
    }
  };

  // Callback when single setting is created or updated
  const handleSettingItemSuccess = () => {
    fetchRows();
    fetchSettings();
  };

  // Extract distinct groups for filtering
  const distinctGroups = useMemo(() => {
    const groups = new Set();
    settingRows.forEach((r) => {
      if (r.group_name) groups.add(r.group_name);
    });
    return Array.from(groups).sort();
  }, [settingRows]);

  // Filtered rows based on search & group
  const filteredRows = useMemo(() => {
    return settingRows.filter((r) => {
      const matchGroup = selectedGroup === 'ALL' || r.group_name === selectedGroup;
      if (!matchGroup) return false;

      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        r.key?.toLowerCase().includes(q) ||
        r.value?.toLowerCase().includes(q) ||
        r.description?.toLowerCase().includes(q) ||
        r.group_name?.toLowerCase().includes(q)
      );
    });
  }, [settingRows, selectedGroup, searchQuery]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 350 }}>
        <CircularProgress sx={{ color: '#EE4D2D' }} />
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Top Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
            <Typography variant="h5" sx={{ fontWeight: 800, color: '#1F2226' }}>
              Restaurant Settings & Configuration
            </Typography>
            <Chip
              label={isOpen ? 'ONLINE · ACCEPTING ORDERS' : 'OFFLINE · CLOSED'}
              size="small"
              sx={{
                bgcolor: isOpen ? '#E6F9EE' : '#F3F4F6',
                color: isOpen ? '#00B14F' : '#6C757D',
                fontWeight: 800,
                fontSize: '0.7rem',
              }}
            />
          </Box>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Store profile, delivery pricing, operational rules, and key-value system settings
          </Typography>
        </Box>
      </Box>

      {/* Navigation Tabs */}
      <Paper elevation={0} sx={{ borderRadius: 3, border: '1px solid #ECEEF1', bgcolor: '#FFF' }}>
        <Tabs
          value={currentTab}
          onChange={(_, val) => setCurrentTab(val)}
          sx={{
            px: 2,
            borderBottom: '1px solid #ECEEF1',
            '& .MuiTab-root': {
              textTransform: 'none',
              fontWeight: 700,
              fontSize: '0.92rem',
              minHeight: 52,
            },
            '& .Mui-selected': {
              color: '#EE4D2D',
            },
            '& .MuiTabs-indicator': {
              bgcolor: '#EE4D2D',
              height: 3,
              borderRadius: '3px 3px 0 0',
            },
          }}
        >
          <Tab icon={<Store size={18} />} iconPosition="start" label="Storefront Profile & Operations" />
          <Tab
            icon={<SlidersHorizontal size={18} />}
            iconPosition="start"
            label={`Key-Value Settings (${settingRows.length})`}
          />
        </Tabs>

        {/* Tab 0: Storefront Profile & Operations */}
        {currentTab === 0 && (
          <Box component="form" onSubmit={handleSubmit(onSubmitProfile)} sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 2 }}>
              <Controller
                name="is_open"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={
                      <Switch
                        checked={field.value}
                        onChange={(e) => field.onChange(e.target.checked)}
                        color="success"
                      />
                    }
                    label={
                      <Typography variant="body2" sx={{ fontWeight: 800, color: field.value ? '#00B14F' : '#DC2626' }}>
                        {field.value ? 'Restaurant Open' : 'Temporarily Closed'}
                      </Typography>
                    }
                  />
                )}
              />

              <Button
                type="submit"
                variant="contained"
                disabled={isSubmitting}
                startIcon={isSubmitting ? <CircularProgress size={18} color="inherit" /> : <Save size={18} />}
                sx={{
                  bgcolor: '#EE4D2D',
                  fontWeight: 800,
                  px: 3,
                  py: 1,
                  '&:hover': { bgcolor: '#D73211' },
                }}
              >
                {isSubmitting ? 'Saving...' : 'Save Settings'}
              </Button>
            </Box>

            <Grid container spacing={3}>
              {/* 1. Restaurant Profile & Identity */}
              <Grid size={{ xs: 12, md: 6 }}>
                <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid #ECEEF1', bgcolor: '#FAFAFA', height: '100%' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2, mb: 2.5 }}>
                    <Store size={20} color="#EE4D2D" />
                    <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#1F2226' }}>
                      Restaurant Identity
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <TextField
                      required
                      fullWidth
                      size="small"
                      label="Restaurant Name"
                      {...register('restaurant_name')}
                      error={Boolean(errors.restaurant_name)}
                      helperText={errors.restaurant_name?.message}
                      sx={{ bgcolor: '#FFF' }}
                    />

                    <TextField
                      fullWidth
                      size="small"
                      label="Slogan / Tagline"
                      {...register('slogan')}
                      error={Boolean(errors.slogan)}
                      helperText={errors.slogan?.message}
                      sx={{ bgcolor: '#FFF' }}
                    />

                    <Box sx={{ display: 'flex', gap: 2 }}>
                      <TextField
                        required
                        fullWidth
                        size="small"
                        label="Customer Hotline"
                        {...register('hotline')}
                        error={Boolean(errors.hotline)}
                        helperText={errors.hotline?.message}
                        sx={{ bgcolor: '#FFF' }}
                      />
                      <TextField
                        required
                        fullWidth
                        size="small"
                        label="Contact Email"
                        {...register('email')}
                        error={Boolean(errors.email)}
                        helperText={errors.email?.message}
                        sx={{ bgcolor: '#FFF' }}
                      />
                    </Box>
                  </Box>
                </Paper>
              </Grid>

              {/* 2. Restaurant Location & Delivery Coverage */}
              <Grid size={{ xs: 12, md: 6 }}>
                <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid #ECEEF1', bgcolor: '#FAFAFA', height: '100%' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2, mb: 2.5 }}>
                    <MapPin size={20} color="#EE4D2D" />
                    <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#1F2226' }}>
                      Physical Address & Delivery Perimeter
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <TextField
                      required
                      fullWidth
                      size="small"
                      label="Restaurant Full Address"
                      slotProps={{
                        inputLabel: {
                          shrink: watchedAddress ? true : undefined,
                        },
                      }}
                      {...register('address')}
                      error={Boolean(errors.address)}
                      helperText={errors.address?.message || 'Primary dispatch point for delivery drivers'}
                      sx={{ bgcolor: '#FFF' }}
                    />

                    <Box>
                      <input type="hidden" {...register('restaurant_address')} />
                      <DeliveryMap
                        height={280}
                        address={watchedAddress}
                        initialPosition={parsedRestaurantCoords}
                        popupTitle="Restaurant Location"
                        onSelect={(point) => {
                          if (point?.lat !== undefined && point?.lng !== undefined) {
                            setValue(
                              'restaurant_address',
                              JSON.stringify({
                                lat: Number(point.lat.toFixed(6)),
                                long: Number(point.lng.toFixed(6)),
                              }),
                              { shouldDirty: true, shouldValidate: true }
                            );
                          }
                          if (point?.address) {
                            setValue('address', point.address, {
                              shouldDirty: true,
                              shouldTouch: true,
                              shouldValidate: true,
                            });
                          }
                        }}
                      />
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.75 }}>
                        Coordinates (<code>restaurant_address</code>):{' '}
                        <strong>
                          {parsedRestaurantCoords
                            ? `${parsedRestaurantCoords.lat}, ${parsedRestaurantCoords.long}`
                            : 'Not set'}
                        </strong>
                      </Typography>
                    </Box>

                    <TextField
                      fullWidth
                      size="small"
                      label="Estimated Delivery Window"
                      {...register('estimated_time')}
                      error={Boolean(errors.estimated_time)}
                      helperText={errors.estimated_time?.message}
                      sx={{ bgcolor: '#FFF' }}
                    />

                    <Box sx={{ display: 'flex', gap: 2 }}>
                      <TextField
                        fullWidth
                        size="small"
                        label="Opens At"
                        type="time"
                        InputLabelProps={{ shrink: true }}
                        {...register('opening_time')}
                        error={Boolean(errors.opening_time)}
                        helperText={errors.opening_time?.message}
                        sx={{ bgcolor: '#FFF' }}
                      />
                      <TextField
                        fullWidth
                        size="small"
                        label="Closes At"
                        type="time"
                        InputLabelProps={{ shrink: true }}
                        {...register('closing_time')}
                        error={Boolean(errors.closing_time)}
                        helperText={errors.closing_time?.message}
                        sx={{ bgcolor: '#FFF' }}
                      />
                    </Box>

                    <TextField
                      fullWidth
                      size="small"
                      label="Public Operating Hours Text"
                      {...register('operating_hours')}
                      error={Boolean(errors.operating_hours)}
                      helperText={errors.operating_hours?.message}
                      sx={{ bgcolor: '#FFF' }}
                    />
                  </Box>
                </Paper>
              </Grid>

              {/* 3. Delivery Fees & Pricing Formula */}
              <Grid size={{ xs: 12, md: 6 }}>
                <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid #ECEEF1', bgcolor: '#FAFAFA', height: '100%' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2, mb: 2.5 }}>
                    <Bike size={20} color="#EE4D2D" />
                    <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#1F2226' }}>
                      Delivery Pricing Formulas
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Base Delivery Fee (VND)"
                      type="number"
                      {...register('default_delivery_fee')}
                      error={Boolean(errors.default_delivery_fee)}
                      helperText={
                        errors.default_delivery_fee?.message ||
                        `Standard shipping charged on customer checkout (${formatVND(defaultDeliveryFee)})`
                      }
                      sx={{ bgcolor: '#FFF' }}
                    />

                    <TextField
                      fullWidth
                      size="small"
                      label="Free-Shipping Threshold (VND)"
                      type="number"
                      {...register('free_ship_threshold')}
                      error={Boolean(errors.free_ship_threshold)}
                      helperText={
                        errors.free_ship_threshold?.message ||
                        `Orders over ${formatVND(freeShipThreshold)} automatically receive 0 VND shipping fee`
                      }
                      sx={{ bgcolor: '#FFF' }}
                    />
                  </Box>
                </Paper>
              </Grid>

              {/* 4. Kitchen Operations & Automation */}
              <Grid size={{ xs: 12, md: 6 }}>
                <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid #ECEEF1', bgcolor: '#FAFAFA', height: '100%' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2, mb: 2.5 }}>
                    <Clock size={20} color="#EE4D2D" />
                    <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#1F2226' }}>
                      Kitchen Dispatch & Automation
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <Controller
                      name="auto_accept_orders"
                      control={control}
                      render={({ field }) => (
                        <FormControlLabel
                          control={
                            <Switch
                              checked={field.value}
                              onChange={(e) => field.onChange(e.target.checked)}
                              color="primary"
                            />
                          }
                          label={
                            <Box>
                              <Typography variant="body2" sx={{ fontWeight: 700 }}>
                                Auto-Confirm Incoming Orders
                              </Typography>
                              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                                Automatically advances Pending orders to Confirmed
                              </Typography>
                            </Box>
                          }
                        />
                      )}
                    />

                    <Controller
                      name="kitchen_rush_mode"
                      control={control}
                      render={({ field }) => (
                        <FormControlLabel
                          control={
                            <Switch
                              checked={field.value}
                              onChange={(e) => field.onChange(e.target.checked)}
                              color="warning"
                            />
                          }
                          label={
                            <Box>
                              <Typography variant="body2" sx={{ fontWeight: 700 }}>
                                Peak Kitchen Rush (+15m buffer)
                              </Typography>
                              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                                Adds 15 mins to estimated delivery time displayed on storefront
                              </Typography>
                            </Box>
                          }
                        />
                      )}
                    />

                    <Controller
                      name="sound_notifications"
                      control={control}
                      render={({ field }) => (
                        <FormControlLabel
                          control={
                            <Switch
                              checked={field.value}
                              onChange={(e) => field.onChange(e.target.checked)}
                              color="primary"
                            />
                          }
                          label={
                            <Box>
                              <Typography variant="body2" sx={{ fontWeight: 700 }}>
                                POS Chime Sound on New Order
                              </Typography>
                              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                                Plays audible alert on kitchen tablet when customer orders
                              </Typography>
                            </Box>
                          }
                        />
                      )}
                    />
                  </Box>
                </Paper>
              </Grid>
            </Grid>
          </Box>
        )}

        {/* Tab 1: Key-Value Settings Management */}
        {currentTab === 1 && (
          <Box sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            {/* Action Bar: Search, Group Filters, Add Button */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flex: 1, minWidth: 260, maxWidth: 400 }}>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Search settings by key, value, or group..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Search size={18} color="#6C757D" />
                      </InputAdornment>
                    ),
                  }}
                />
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <IconButton onClick={fetchRows} disabled={rowsLoading} sx={{ border: '1px solid #ECEEF1' }}>
                  <RefreshCw size={18} className={rowsLoading ? 'animate-spin' : ''} />
                </IconButton>
                <Button
                  variant="contained"
                  startIcon={<Plus size={18} />}
                  onClick={handleOpenAdd}
                  sx={{
                    bgcolor: '#EE4D2D',
                    fontWeight: 700,
                    px: 2.5,
                    py: 0.9,
                    '&:hover': { bgcolor: '#D73211' },
                  }}
                >
                  Add Setting
                </Button>
              </Box>
            </Box>

            {/* Group Filter Chips */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
              <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', mr: 0.5 }}>
                Group:
              </Typography>
              <Chip
                label="All"
                size="small"
                onClick={() => setSelectedGroup('ALL')}
                color={selectedGroup === 'ALL' ? 'primary' : 'default'}
                variant={selectedGroup === 'ALL' ? 'filled' : 'outlined'}
                sx={{
                  fontWeight: 700,
                  bgcolor: selectedGroup === 'ALL' ? '#EE4D2D' : undefined,
                  '&:hover': { bgcolor: selectedGroup === 'ALL' ? '#D73211' : undefined },
                }}
              />
              {distinctGroups.map((g) => (
                <Chip
                  key={g}
                  label={g}
                  size="small"
                  onClick={() => setSelectedGroup(g)}
                  color={selectedGroup === g ? 'primary' : 'default'}
                  variant={selectedGroup === g ? 'filled' : 'outlined'}
                  sx={{
                    fontWeight: 700,
                    bgcolor: selectedGroup === g ? '#EE4D2D' : undefined,
                    '&:hover': { bgcolor: selectedGroup === g ? '#D73211' : undefined },
                  }}
                />
              ))}
            </Box>

            {/* Settings Table */}
            <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #ECEEF1', borderRadius: 2 }}>
              <Table size="small">
                <TableHead sx={{ bgcolor: '#F8F9FA' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 800, color: '#495057', width: 60 }}>ID</TableCell>
                    <TableCell sx={{ fontWeight: 800, color: '#495057', minWidth: 200 }}>Key</TableCell>
                    <TableCell sx={{ fontWeight: 800, color: '#495057', minWidth: 220 }}>Value</TableCell>
                    <TableCell sx={{ fontWeight: 800, color: '#495057', width: 120 }}>Group</TableCell>
                    <TableCell sx={{ fontWeight: 800, color: '#495057', minWidth: 220 }}>Description</TableCell>
                    <TableCell sx={{ fontWeight: 800, color: '#495057', width: 150 }}>Updated At</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 800, color: '#495057', width: 110 }}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {rowsLoading ? (
                    <TableRow>
                      <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                        <CircularProgress size={30} sx={{ color: '#EE4D2D' }} />
                      </TableCell>
                    </TableRow>
                  ) : filteredRows.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} align="center" sx={{ py: 6, color: 'text.secondary' }}>
                        No settings found matching criteria.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredRows.map((row) => (
                      <TableRow key={row.id} hover sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                        <TableCell sx={{ color: 'text.secondary', fontWeight: 600 }}>
                          #{row.id}
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={row.key}
                            size="small"
                            sx={{
                              fontFamily: 'monospace',
                              fontWeight: 700,
                              bgcolor: '#F3F4F6',
                              color: '#1F2226',
                              borderRadius: 1,
                            }}
                          />
                        </TableCell>
                        <TableCell>
                          <Tooltip title={row.value || '(empty)'} arrow placement="top">
                            <Typography
                              variant="body2"
                              sx={{
                                maxWidth: 280,
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                fontWeight: 500,
                                color: '#1F2226',
                              }}
                            >
                              {row.value || <span style={{ color: '#9CA3AF', fontStyle: 'italic' }}>empty</span>}
                            </Typography>
                          </Tooltip>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={row.group_name || 'general'}
                            size="small"
                            sx={{
                              fontSize: '0.72rem',
                              fontWeight: 600,
                              bgcolor: '#EFF6FF',
                              color: '#2563EB',
                            }}
                          />
                        </TableCell>
                        <TableCell sx={{ color: 'text.secondary', fontSize: '0.85rem' }}>
                          {row.description || '—'}
                        </TableCell>
                        <TableCell sx={{ color: 'text.secondary', fontSize: '0.8rem' }}>
                          {row.updated_at ? new Date(row.updated_at).toLocaleString() : '—'}
                        </TableCell>
                        <TableCell align="right">
                          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5 }}>
                            <Tooltip title="Edit Setting">
                              <IconButton size="small" onClick={() => handleOpenEdit(row)} sx={{ color: '#3B82F6' }}>
                                <Edit2 size={16} />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete Setting">
                              <IconButton size="small" onClick={() => handleOpenDelete(row)} sx={{ color: '#DC2626' }}>
                                <Trash2 size={16} />
                              </IconButton>
                            </Tooltip>
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        )}
      </Paper>

      {/* Add / Edit Setting Modal */}
      <SettingItemModal
        open={itemModalOpen}
        onClose={() => setItemModalOpen(false)}
        setting={selectedSetting}
        onSuccess={handleSettingItemSuccess}
        onShowToast={onShowToast}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3, p: 1 } }}
      >
        <DialogTitle sx={{ fontWeight: 800, color: '#DC2626', display: 'flex', alignItems: 'center', gap: 1 }}>
          <AlertTriangle size={22} color="#DC2626" />
          Delete Setting
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Are you sure you want to delete setting <strong>&quot;{settingToDelete?.key}&quot;</strong>? This action cannot be undone and may affect system behavior relying on this key.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDeleteDialogOpen(false)} disabled={deleting} sx={{ color: 'text.secondary', fontWeight: 600 }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleConfirmDelete}
            disabled={deleting}
            sx={{ fontWeight: 700, px: 2.5 }}
          >
            {deleting ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
