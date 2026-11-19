import { useState, useEffect, useCallback, useMemo } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Box,
  Paper,
  Typography,
  Chip,
  Button,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Switch,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  LinearProgress,
  MenuItem,
  Grid,
  CircularProgress,
  Snackbar,
  Alert,
  Tooltip,
  FormControlLabel,
  InputAdornment,
  Select,
} from '@mui/material';
import {
  Plus,
  Edit2,
  Trash2,
  TicketPercent,
  Copy,
  Calendar,
  RefreshCw,
  AlertTriangle,
  Search,
  X,
  CheckCircle2,
  Clock,
  Sparkles,
} from 'lucide-react';
const formatVND = (amount) =>
  new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(Number(amount || 0)) + ' PLN';
import {
  createVoucherSchema,
  updateVoucherSchema,
  defaultVoucherValues,
} from '../../schemas';
import {
  getAdminVouchers,
  createAdminVoucher,
  updateAdminVoucher,
  toggleAdminVoucher,
  deleteAdminVoucher,
} from '../../services/voucherService';

export default function VouchersManagement({ onShowToast }) {
  const [vouchers, setVouchers] = useState([]);
  const [loading, setLoading] = useState(false);

  // Filter & Search states
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL'); // 'ALL' | 'ACTIVE' | 'INACTIVE'
  const [typeFilter, setTypeFilter] = useState('ALL'); // 'ALL' | 'PERCENT' | 'FIXED'

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingVoucher, setEditingVoucher] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [voucherToDelete, setVoucherToDelete] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Local Toast notification
  const [localToast, setLocalToast] = useState({ open: false, message: '', severity: 'success' });
  const showToastMsg = (msg, sev = 'success') => {
    if (onShowToast) onShowToast(msg, sev);
    else setLocalToast({ open: true, message: msg, severity: sev });
  };

  // React Hook Form with Zod Resolver per schema
  const {
    register,
    handleSubmit,
    reset,
    control,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: (values, context, options) => {
      const activeSchema = context?.isEdit ? updateVoucherSchema : createVoucherSchema;
      return zodResolver(activeSchema)(values, context, options);
    },
    context: { isEdit: Boolean(editingVoucher) },
    defaultValues: defaultVoucherValues,
  });

  const selectedDiscountType = watch('discount_type');

  // Fetch voucher list from Admin API
  const fetchVouchers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAdminVouchers();
      const list = Array.isArray(res) ? res : res?.data || [];
      setVouchers(list);
    } catch (err) {
      console.error('Error fetching vouchers:', err);
      const msg = typeof err === 'string' ? err : err?.message || 'Failed to load vouchers list from server';
      showToastMsg(msg, 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchVouchers();
  }, [fetchVouchers]);

  // Open Add Dialog
  const handleOpenAdd = () => {
    setEditingVoucher(null);
    reset(defaultVoucherValues);
    setModalOpen(true);
  };

  // Open Edit Dialog
  const handleOpenEdit = (voucher) => {
    setEditingVoucher(voucher);
    reset({
      code: voucher.code,
      title: voucher.title,
      description: voucher.description || '',
      discount_type: voucher.discount_type || 'FIXED',
      discount_value: voucher.discount_value,
      min_order_amount: voucher.min_order_amount || 0,
      max_discount_amount: voucher.max_discount_amount ?? '',
      usage_limit: voucher.usage_limit || 100,
      start_date: voucher.start_date ? String(voucher.start_date).split('T')[0] : '',
      end_date: voucher.end_date ? String(voucher.end_date).split('T')[0] : '',
      is_active: Boolean(voucher.is_active),
    });
    setModalOpen(true);
  };

  // Handle Form Submit (Add or Edit) via React Hook Form & Zod
  const onSubmitVoucher = async (values) => {
    try {
      const payload = {
        code: values.code.trim().toUpperCase(),
        title: values.title.trim(),
        description: values.description?.trim() || null,
        discount_type: values.discount_type,
        discount_value: Number(values.discount_value),
        min_order_amount: Number(values.min_order_amount) || 0,
        max_discount_amount:
          values.discount_type === 'PERCENT' && values.max_discount_amount !== '' && values.max_discount_amount !== null
            ? Number(values.max_discount_amount)
            : null,
        usage_limit: Number(values.usage_limit) || 100,
        start_date: values.start_date || null,
        end_date: values.end_date || null,
        is_active: Boolean(values.is_active),
      };

      if (editingVoucher) {
        await updateAdminVoucher(editingVoucher.id, payload);
        showToastMsg(`Voucher "${payload.code}" updated successfully!`, 'success');
      } else {
        await createAdminVoucher(payload);
        showToastMsg(`New voucher "${payload.code}" created successfully!`, 'success');
      }

      setModalOpen(false);
      fetchVouchers();
    } catch (err) {
      console.error('Error saving voucher:', err);
      const msg =
        typeof err === 'string'
          ? err
          : err?.response?.data?.message || err?.message || 'An error occurred while saving voucher';
      showToastMsg(msg, 'error');
    }
  };

  // Toggle voucher active status
  const handleToggleActive = async (voucher) => {
    setActionLoading(true);
    try {
      const res = await toggleAdminVoucher(voucher.id);
      const updated = res?.data || res;
      const newActive = updated?.is_active !== undefined ? Boolean(updated.is_active) : !voucher.is_active;

      setVouchers((prev) =>
        prev.map((v) => (v.id === voucher.id ? { ...v, is_active: newActive } : v))
      );
      showToastMsg(
        `Voucher "${voucher.code}" ${newActive ? 'activated' : 'deactivated'} successfully!`,
        'success'
      );
    } catch (err) {
      console.error('Error updating voucher status:', err);
      const msg =
        typeof err === 'string'
          ? err
          : err?.response?.data?.message || err?.message || 'Failed to update voucher status';
      showToastMsg(msg, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // Delete voucher (Soft-delete)
  const handleConfirmDelete = async () => {
    if (!voucherToDelete) return;
    setActionLoading(true);
    try {
      await deleteAdminVoucher(voucherToDelete.id);
      showToastMsg(`Voucher "${voucherToDelete.code}" deleted successfully!`, 'success');
      setDeleteDialogOpen(false);
      setVoucherToDelete(null);
      fetchVouchers();
    } catch (err) {
      console.error('Error deleting voucher:', err);
      const msg =
        typeof err === 'string'
          ? err
          : err?.response?.data?.message || err?.message || 'Failed to delete voucher';
      showToastMsg(msg, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // Copy voucher code to Clipboard
  const handleCopyCode = (code) => {
    navigator.clipboard.writeText(code);
    showToastMsg(`Voucher code ${code} copied to clipboard!`, 'info');
  };

  // Filtered vouchers list based on search, status, type
  const filteredVouchers = useMemo(() => {
    return vouchers.filter((v) => {
      // Search by code or title
      if (searchQuery.trim()) {
        const query = searchQuery.trim().toLowerCase();
        const matchCode = v.code?.toLowerCase().includes(query);
        const matchTitle = v.title?.toLowerCase().includes(query);
        if (!matchCode && !matchTitle) return false;
      }

      // Filter status
      if (statusFilter === 'ACTIVE' && !v.is_active) return false;
      if (statusFilter === 'INACTIVE' && v.is_active) return false;

      // Filter discount type
      if (typeFilter !== 'ALL' && v.discount_type !== typeFilter) return false;

      return true;
    });
  }, [vouchers, searchQuery, statusFilter, typeFilter]);

  // Quick statistics calculation
  const totalUsed = vouchers.reduce((acc, v) => acc + (v.used_count || 0), 0);
  const activeCount = vouchers.filter((v) => v.is_active).length;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
      {/* Title & Action Bar */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 2,
        }}
      >
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 900, color: '#1F2226' }}>
            Vouchers & Deals Management
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
            Create promotional campaigns, percentage discounts, or fixed cash vouchers.
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
          <IconButton
            onClick={fetchVouchers}
            disabled={loading}
            sx={{
              bgcolor: '#FFF',
              border: '1px solid #E5E7EB',
              '&:hover': { bgcolor: '#F9FAFB' },
            }}
            title="Refresh list"
          >
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
          </IconButton>
          <Button
            variant="contained"
            startIcon={<Plus size={18} />}
            onClick={handleOpenAdd}
            sx={{
              bgcolor: '#EE4D2D',
              fontWeight: 800,
              px: 2.5,
              py: 1,
              '&:hover': { bgcolor: '#D73211' },
            }}
          >
            Create New Voucher
          </Button>
        </Box>
      </Box>

      {/* Summary KPI Strip */}
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Paper
            elevation={0}
            sx={{ p: 2.2, borderRadius: 2.5, border: '1px solid #ECEEF1', bgcolor: '#FFF' }}
          >
            <Typography
              variant="caption"
              sx={{ color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase' }}
            >
              Active Campaigns
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 900, color: '#1F2226', mt: 0.5 }}>
              {activeCount} / {vouchers.length}
            </Typography>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Paper
            elevation={0}
            sx={{ p: 2.2, borderRadius: 2.5, border: '1px solid #ECEEF1', bgcolor: '#FFF' }}
          >
            <Typography
              variant="caption"
              sx={{ color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase' }}
            >
              Total Redemptions
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 900, color: '#EE4D2D', mt: 0.5 }}>
              {totalUsed.toLocaleString('en-US')}
            </Typography>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Paper
            elevation={0}
            sx={{ p: 2.2, borderRadius: 2.5, border: '1px solid #ECEEF1', bgcolor: '#FFF' }}
          >
            <Typography
              variant="caption"
              sx={{ color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase' }}
            >
              Estimated Customer Savings
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 900, color: '#00B14F', mt: 0.5 }}>
              {formatVND(totalUsed * 25000)}
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Filter & Search Bar */}
      <Paper
        elevation={0}
        sx={{
          p: 2,
          borderRadius: 3,
          border: '1px solid #ECEEF1',
          bgcolor: '#FFF',
          display: 'flex',
          flexWrap: 'wrap',
          gap: 2,
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Box sx={{ flexGrow: 1, minWidth: { xs: '100%', sm: 280, md: 360 }, display: 'flex', gap: 1 }}>
          <TextField
            size="small"
            placeholder="Search by voucher code, campaign title..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            fullWidth
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search size={18} color="#9CA3AF" />
                </InputAdornment>
              ),
              endAdornment: searchQuery ? (
                <InputAdornment position="end">
                  <IconButton size="small" onClick={() => setSearchQuery('')}>
                    <X size={15} />
                  </IconButton>
                </InputAdornment>
              ) : null,
            }}
          />
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap', width: { xs: '100%', sm: 'auto' } }}>
          <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 600 }}>
            Type:
          </Typography>
          <Select
            size="small"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            sx={{ minWidth: 140, bgcolor: '#F9FAFB', fontWeight: 600, fontSize: '0.85rem' }}
          >
            <MenuItem value="ALL">All Types</MenuItem>
            <MenuItem value="PERCENT">Percentage (%)</MenuItem>
            <MenuItem value="FIXED">Fixed Amount (VND)</MenuItem>
          </Select>

          <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 600 }}>
            Status:
          </Typography>
          <Select
            size="small"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            sx={{ minWidth: 140, bgcolor: '#F9FAFB', fontWeight: 600, fontSize: '0.85rem' }}
          >
            <MenuItem value="ALL">All</MenuItem>
            <MenuItem value="ACTIVE">Active</MenuItem>
            <MenuItem value="INACTIVE">Inactive</MenuItem>
          </Select>
        </Box>
      </Paper>

      {/* Loading Indicator */}
      {loading ? (
        <Paper
          elevation={0}
          sx={{
            p: 8,
            borderRadius: 3,
            border: '1px solid #ECEEF1',
            bgcolor: '#FFF',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 2,
          }}
        >
          <CircularProgress size={36} sx={{ color: '#EE4D2D' }} />
          <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 600 }}>
            Loading voucher data from server...
          </Typography>
        </Paper>
      ) : filteredVouchers.length === 0 ? (
        <Paper
          elevation={0}
          sx={{
            p: 8,
            borderRadius: 3,
            border: '1px solid #ECEEF1',
            bgcolor: '#FFF',
            textAlign: 'center',
          }}
        >
          <TicketPercent size={48} color="#9CA3AF" style={{ margin: '0 auto 12px' }} />
          <Typography variant="h6" sx={{ fontWeight: 800, color: '#374151' }}>
            {vouchers.length === 0 ? 'No vouchers created yet' : 'No matching vouchers found'}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5, mb: 2 }}>
            {vouchers.length === 0
              ? 'Click "Create New Voucher" to start your first promotional campaign.'
              : 'Try searching with different keywords or adjusting the filters.'}
          </Typography>
          {vouchers.length === 0 && (
            <Button variant="contained" onClick={handleOpenAdd} sx={{ bgcolor: '#EE4D2D', fontWeight: 800 }}>
              Create First Voucher
            </Button>
          )}
        </Paper>
      ) : (
        /* Vouchers Table */
        <Paper
          elevation={0}
          sx={{
            borderRadius: 3,
            border: '1px solid #ECEEF1',
            bgcolor: '#FFF',
            overflow: 'hidden',
          }}
        >
          <TableContainer>
            <Table>
              <TableHead sx={{ bgcolor: '#F9FAFB' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 800, color: '#6C757D', py: 1.8 }}>Voucher Code</TableCell>
                  <TableCell sx={{ fontWeight: 800, color: '#6C757D' }}>Campaign & Description</TableCell>
                  <TableCell sx={{ fontWeight: 800, color: '#6C757D' }}>Discount</TableCell>
                  <TableCell sx={{ fontWeight: 800, color: '#6C757D' }}>Min Order</TableCell>
                  <TableCell sx={{ fontWeight: 800, color: '#6C757D' }}>Usage</TableCell>
                  <TableCell sx={{ fontWeight: 800, color: '#6C757D' }}>Validity</TableCell>
                  <TableCell sx={{ fontWeight: 800, color: '#6C757D' }}>Status</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 800, color: '#6C757D' }}>
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredVouchers.map((v) => {
                  const usedPercent = Math.min(
                    100,
                    Math.round(((v.used_count || 0) / (v.usage_limit || 1)) * 100)
                  );

                  return (
                    <TableRow key={v.id || v.code} hover>
                      <TableCell sx={{ py: 2 }}>
                        <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}>
                          <Chip
                            label={v.code}
                            size="small"
                            sx={{
                              fontWeight: 900,
                              fontFamily: 'monospace',
                              bgcolor: '#FFF1ED',
                              color: '#EE4D2D',
                              letterSpacing: '0.05em',
                              fontSize: '0.8rem',
                            }}
                          />
                          <Tooltip title="Copy code">
                            <IconButton size="small" onClick={() => handleCopyCode(v.code)}>
                              <Copy size={13} color="#9CA3AF" />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </TableCell>

                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{ fontWeight: 800, color: '#1F2226' }}
                        >
                          {v.title}
                        </Typography>
                        <Typography
                          variant="caption"
                          sx={{
                            color: 'text.secondary',
                            display: '-webkit-box',
                            WebkitLineClamp: 1,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                            maxWidth: 260,
                          }}
                        >
                          {v.description || 'No additional description'}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Typography
                          variant="subtitle2"
                          sx={{ fontWeight: 800, color: '#EE4D2D' }}
                        >
                          {v.discount_type === 'PERCENT'
                            ? `${v.discount_value}% OFF`
                            : `-${formatVND(v.discount_value)}`}
                        </Typography>
                        {v.discount_type === 'PERCENT' && v.max_discount_amount && (
                          <Typography
                            variant="caption"
                            sx={{ color: 'text.secondary', display: 'block' }}
                          >
                            Max: {formatVND(v.max_discount_amount)}
                          </Typography>
                        )}
                      </TableCell>

                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {v.min_order_amount ? formatVND(v.min_order_amount) : 'None required'}
                        </Typography>
                      </TableCell>

                      <TableCell sx={{ minWidth: 140 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                          <Typography variant="caption" sx={{ fontWeight: 700 }}>
                            {v.used_count || 0} / {v.usage_limit || 0}
                          </Typography>
                          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                            {usedPercent}%
                          </Typography>
                        </Box>
                        <LinearProgress
                          variant="determinate"
                          value={usedPercent}
                          sx={{
                            height: 6,
                            borderRadius: 3,
                            bgcolor: '#F3F4F6',
                            '& .MuiLinearProgress-bar': {
                              bgcolor: usedPercent > 85 ? '#DC2626' : '#EE4D2D',
                            },
                          }}
                        />
                      </TableCell>

                      <TableCell>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.2 }}>
                          {v.start_date && (
                            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                              From: {String(v.start_date).split('T')[0]}
                            </Typography>
                          )}
                          <Typography
                            variant="body2"
                            sx={{
                              color: v.end_date ? '#4A5568' : '#00B14F',
                              fontSize: '0.82rem',
                              fontWeight: 600,
                            }}
                          >
                            {v.end_date ? `Until: ${String(v.end_date).split('T')[0]}` : 'Lifetime / No expiry'}
                          </Typography>
                        </Box>
                      </TableCell>

                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <Switch
                            checked={Boolean(v.is_active)}
                            onChange={() => handleToggleActive(v)}
                            color="success"
                            size="small"
                            disabled={actionLoading}
                          />
                          <Chip
                            label={v.is_active ? 'Active' : 'Inactive'}
                            size="small"
                            sx={{
                              fontSize: '0.68rem',
                              fontWeight: 800,
                              bgcolor: v.is_active ? '#E8F8EE' : '#F3F4F6',
                              color: v.is_active ? '#00B14F' : '#9CA3AF',
                              height: 22,
                            }}
                          />
                        </Box>
                      </TableCell>

                      <TableCell align="right">
                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5 }}>
                          <IconButton
                            size="small"
                            onClick={() => handleOpenEdit(v)}
                            sx={{ color: '#4A5568', '&:hover': { bgcolor: '#F3F4F6' } }}
                            title="Edit voucher"
                          >
                            <Edit2 size={16} />
                          </IconButton>
                          <IconButton
                            size="small"
                            onClick={() => {
                              setVoucherToDelete(v);
                              setDeleteDialogOpen(true);
                            }}
                            sx={{ color: '#EF4444', '&:hover': { bgcolor: '#FEE2E2' } }}
                            title="Delete voucher"
                          >
                            <Trash2 size={16} />
                          </IconButton>
                        </Box>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Table footer showing total vouchers count */}
          <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #ECEEF1' }}>
            <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 600 }}>
              Total <strong style={{ color: '#1F2226' }}>{filteredVouchers.length}</strong> vouchers
              {filteredVouchers.length !== vouchers.length && ` (Filtered from ${vouchers.length} vouchers)`}
            </Typography>
          </Box>
        </Paper>
      )}

      {/* Create / Edit Voucher Modal (React Hook Form + Zod Resolver) */}
      <Dialog open={modalOpen} onClose={() => setModalOpen(false)} maxWidth="sm" fullWidth>
        <Box component="form" onSubmit={handleSubmit(onSubmitVoucher)}>
          <DialogTitle sx={{ fontWeight: 800 }}>
            {editingVoucher ? `Edit Voucher "${editingVoucher.code}"` : 'Create New Voucher'}
          </DialogTitle>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            {/* Voucher Code & Discount Type */}
            <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
              <TextField
                required
                fullWidth
                size="small"
                label="Voucher Code (e.g. SAVE20K)"
                {...register('code')}
                error={Boolean(errors.code)}
                helperText={errors.code?.message}
                inputProps={{ style: { textTransform: 'uppercase' } }}
              />

              <Controller
                name="discount_type"
                control={control}
                render={({ field }) => (
                  <TextField
                    select
                    fullWidth
                    size="small"
                    label="Discount Type"
                    value={field.value}
                    onChange={field.onChange}
                    error={Boolean(errors.discount_type)}
                    helperText={errors.discount_type?.message}
                  >
                    <MenuItem value="FIXED">Fixed Amount (VND)</MenuItem>
                    <MenuItem value="PERCENT">Percentage (%)</MenuItem>
                  </TextField>
                )}
              />
            </Box>

            {/* Campaign Title */}
            <TextField
              required
              fullWidth
              size="small"
              label="Campaign Title (e.g. 20K Off for New Users)"
              {...register('title')}
              error={Boolean(errors.title)}
              helperText={errors.title?.message}
            />

            {/* Discount Value & Min Order Amount */}
            <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
              <TextField
                required
                fullWidth
                size="small"
                label={
                  selectedDiscountType === 'PERCENT'
                    ? 'Discount Percentage (%) [1 - 100]'
                    : 'Discount Amount (VND)'
                }
                type="number"
                {...register('discount_value')}
                error={Boolean(errors.discount_value)}
                helperText={errors.discount_value?.message}
              />

              <TextField
                fullWidth
                size="small"
                label="Minimum Order Amount (VND)"
                type="number"
                {...register('min_order_amount')}
                error={Boolean(errors.min_order_amount)}
                helperText={errors.min_order_amount?.message}
              />
            </Box>

            {/* Max Discount Amount (for PERCENT) */}
            {selectedDiscountType === 'PERCENT' && (
              <TextField
                fullWidth
                size="small"
                label="Maximum Discount Amount (VND)"
                type="number"
                {...register('max_discount_amount')}
                error={Boolean(errors.max_discount_amount)}
                helperText={errors.max_discount_amount?.message || 'Leave blank for unlimited discount ceiling'}
              />
            )}

            {/* Start Date & End Date */}
            <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
              <Box sx={{ flex: 1 }}>
                <Typography variant="body2" sx={{ fontWeight: 700, color: '#374151', mb: 0.8, display: 'flex', alignItems: 'center', gap: 0.8 }}>
                  <Calendar size={15} color="#EE4D2D" />
                  Start Date
                </Typography>
                <TextField
                  fullWidth
                  size="small"
                  type="date"
                  {...register('start_date')}
                  error={Boolean(errors.start_date)}
                  helperText={errors.start_date?.message || 'Leave blank to apply immediately'}
                  sx={{
                    bgcolor: '#FFF',
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                    },
                  }}
                />
              </Box>

              <Box sx={{ flex: 1 }}>
                <Typography variant="body2" sx={{ fontWeight: 700, color: '#374151', mb: 0.8, display: 'flex', alignItems: 'center', gap: 0.8 }}>
                  <Calendar size={15} color="#EE4D2D" />
                  End Date
                </Typography>
                <TextField
                  fullWidth
                  size="small"
                  type="date"
                  {...register('end_date')}
                  error={Boolean(errors.end_date)}
                  helperText={errors.end_date?.message || 'Leave blank for lifetime validity'}
                  sx={{
                    bgcolor: '#FFF',
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                    },
                  }}
                />
              </Box>
            </Box>

            {/* Usage limit */}
            <TextField
              fullWidth
              size="small"
              label="Total Usage Limit"
              type="number"
              {...register('usage_limit')}
              error={Boolean(errors.usage_limit)}
              helperText={errors.usage_limit?.message}
            />

            {/* Description */}
            <TextField
              fullWidth
              multiline
              rows={2.5}
              size="small"
              label="Description & Terms of Use"
              {...register('description')}
              error={Boolean(errors.description)}
              helperText={errors.description?.message}
            />

            {/* Switch Active */}
            <Controller
              name="is_active"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={
                    <Switch
                      checked={Boolean(field.value)}
                      onChange={(e) => field.onChange(e.target.checked)}
                      color="success"
                    />
                  }
                  label={
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                      Activate Immediately
                    </Typography>
                  }
                />
              )}
            />
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button
              onClick={() => setModalOpen(false)}
              sx={{ color: '#6C757D', fontWeight: 700 }}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={isSubmitting}
              sx={{
                bgcolor: '#EE4D2D',
                fontWeight: 800,
                '&:hover': { bgcolor: '#D73211' },
              }}
            >
              {isSubmitting ? (
                <CircularProgress size={20} color="inherit" />
              ) : editingVoucher ? (
                'Save Changes'
              ) : (
                'Issue Voucher'
              )}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 1 }}>
          <AlertTriangle size={22} color="#DC2626" />
          Confirm Delete Voucher
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1 }}>
            Are you sure you want to delete voucher{' '}
            <strong style={{ color: '#EE4D2D' }}>{voucherToDelete?.code}</strong>? Customers will no
            longer be able to use this voucher at checkout.
          </Typography>
          {voucherToDelete?.used_count > 0 && (
            <Alert severity="info" sx={{ mt: 1, fontSize: '0.82rem', fontWeight: 600 }}>
              This voucher has already been redeemed <strong>{voucherToDelete.used_count} time(s)</strong>.
            </Alert>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button
            onClick={() => setDeleteDialogOpen(false)}
            sx={{ color: '#6C757D', fontWeight: 700 }}
            disabled={actionLoading}
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirmDelete}
            variant="contained"
            color="error"
            disabled={actionLoading}
            sx={{ fontWeight: 800 }}
          >
            {actionLoading ? <CircularProgress size={20} color="inherit" /> : 'Delete Voucher'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Local Toast notification */}
      <Snackbar
        open={localToast.open}
        autoHideDuration={4000}
        onClose={() => setLocalToast({ ...localToast, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setLocalToast({ ...localToast, open: false })}
          severity={localToast.severity}
          sx={{ width: '100%', fontWeight: 700 }}
        >
          {localToast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
