import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Paper,
  Typography,
  Chip,
  Button,
  TextField,
  InputAdornment,
  MenuItem,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Drawer,
  Divider,
  IconButton,
  Stepper,
  Step,
  StepLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tabs,
  Tab,
  CircularProgress,
  Pagination,
  Alert,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import {
  Search,
  X,
  Phone,
  MapPin,
  Clock,
  Printer,
  Ban,
  Navigation,
  User,
  RefreshCw,
  CheckCircle,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { cancelOrderSchema } from '../../schemas/order.schema';
import orderService from '../../services/orderService';
const formatVND = (amount) =>
  new Intl.NumberFormat('pl-PL', { maximumFractionDigits: 2 }).format(Number(amount || 0)) + ' PLN';
import {
  ORDER_STATUS_CONFIG,
  PAYMENT_STATUS_CONFIG,
} from '../../constants/orderStatus';

const STATUS_TABS = [
  { id: 'ALL', label: 'Wszystkie zamówienia' },
  { id: 'PENDING', label: 'Oczekujące' },
  { id: 'CONFIRM', label: 'Potwierdzone' },
  { id: 'COMPLETED', label: 'Zakończone' },
  { id: 'FAILED', label: 'Nieudane' },
];

const ORDER_TIMELINE_STEPS = ['PENDING', 'CONFIRM', 'COMPLETED'];

const QUICK_CANCEL_REASONS = [
  'Brak składników do zamówionych dań',
  'Klient poprosił o anulowanie',
  'Adres dostawy poza strefą obsługi / brak kontaktu z klientem',
  'Błędnie zdublowane zamówienie',
];

export default function OrdersManagement({ onShowToast }) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const [activeStatusTab, setActiveStatusTab] = useState('ALL');
  const [searchInput, setSearchInput] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [searchTrigger, setSearchTrigger] = useState(0);
  const [paymentFilter, setPaymentFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('newest');

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  // Cancel order form with React Hook Form + Zod Resolver
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(cancelOrderSchema),
    defaultValues: {
      note: '',
    },
  });

  // Fetch orders list from API
  const fetchOrders = useCallback(
    async (pageToLoad = page, limitToLoad = limit, searchToQuery = appliedSearch) => {
      setLoading(true);
      try {
        const params = {
          page: pageToLoad,
          limit: limitToLoad,
          order_status: activeStatusTab,
          payment_status: 'ALL',
          payment_method: paymentFilter,
          sort_by: sortBy,
        };

        if (searchToQuery && searchToQuery.trim()) {
          params.search = searchToQuery.trim();
        }

        const res = await orderService.getAdminOrders(params);

        // Safe extraction of response data
        let items = [];
        let pag = {
          page: pageToLoad,
          limit: limitToLoad,
          total: 0,
          totalPages: 1,
        };

        if (Array.isArray(res)) {
          items = res;
          pag.total = items.length;
          pag.totalPages = Math.ceil(items.length / limitToLoad) || 1;
        } else if (res && typeof res === 'object') {
          if (Array.isArray(res.items)) {
            items = res.items;
          } else if (Array.isArray(res.data)) {
            items = res.data;
          } else if (res.data && Array.isArray(res.data.items)) {
            items = res.data.items;
          }

          const p = res.pagination || res.data?.pagination;
          if (p) {
            pag = {
              page: Number(p.page) || pageToLoad,
              limit: Number(p.limit) || limitToLoad,
              total: Number(p.total) || items.length,
              totalPages: Number(p.totalPages) || Math.ceil((Number(p.total) || items.length) / limitToLoad) || 1,
            };
          } else {
            pag.total = items.length;
            pag.totalPages = Math.ceil(items.length / limitToLoad) || 1;
          }
        }

        setOrders(items);
        setPagination(pag);
      } catch (err) {
        if (onShowToast) {
          onShowToast(
            err.response?.data?.message || err.message || 'Nie udało się załadować listy zamówień',
            'error'
          );
        }
      } finally {
        setLoading(false);
      }
    },
    [page, limit, activeStatusTab, paymentFilter, sortBy, appliedSearch, onShowToast]
  );

  // Call API when tab, filter, sort, limit, page change, or search is triggered
  useEffect(() => {
    fetchOrders(page, limit, appliedSearch);
  }, [page, limit, activeStatusTab, paymentFilter, sortBy, searchTrigger]);

  // Handle order status tab change
  const handleTabChange = (_, val) => {
    setActiveStatusTab(val);
    setPage(1);
  };

  // Handle payment method filter change
  const handlePaymentFilterChange = (e) => {
    setPaymentFilter(e.target.value);
    setPage(1);
  };

  // Handle sort change
  const handleSortChange = (e) => {
    setSortBy(e.target.value);
    setPage(1);
  };

  // Handle search submit: call API once on click or Enter
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setAppliedSearch(searchInput.trim());
    setPage(1);
    setSearchTrigger((prev) => prev + 1);
  };

  // Handle search clear: reset input and reload page 1
  const handleClearSearch = () => {
    setSearchInput('');
    setAppliedSearch('');
    setPage(1);
    setSearchTrigger((prev) => prev + 1);
  };

  // Handle items per page limit change
  const handleLimitChange = (e) => {
    const newLimit = Number(e.target.value);
    setLimit(newLimit);
    setPage(1);
  };

  // Handle pagination page change
  const handlePageChange = (_, newPage) => {
    setPage(newPage);
  };

  // View order detail
  const handleInspectOrder = async (orderSummary) => {
    setSelectedOrder(orderSummary);
    setDetailLoading(true);
    try {
      const res = await orderService.getAdminOrderDetail(orderSummary.id);
      const detail = res?.data || res;
      if (detail && (detail.id || detail.order_code)) {
        setSelectedOrder(detail);
      }
    } catch {
      // handled silently
    } finally {
      setDetailLoading(false);
    }
  };

  // Advance order status (State machine)
  const handleAdvanceOrderStatus = async (orderId, nextStatus) => {
    if (!nextStatus) return;
    setActionLoading(true);
    try {
      const res = await orderService.updateAdminOrderStatus(orderId, {
        order_status: nextStatus,
      });
      const updated = res?.data || res;

      if (onShowToast) {
        onShowToast(
          `Zamówienie #${orderId} zmieniło status na „${ORDER_STATUS_CONFIG[nextStatus]?.label || nextStatus}”!`,
          'success'
        );
      }

      // Update selectedOrder if open
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder((prev) => ({
          ...prev,
          ...(typeof updated === 'object' ? updated : {}),
          order_status: nextStatus,
          orderStatus: nextStatus,
        }));
      }

      fetchOrders(page, limit);
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Nie udało się zaktualizować statusu zamówienia';
      if (onShowToast) onShowToast(msg, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // Confirm cancel order via Zod form
  const onSubmitCancel = async (data) => {
    if (!selectedOrder) return;
    setActionLoading(true);
    try {
      const res = await orderService.updateAdminOrderStatus(selectedOrder.id, {
        order_status: 'FAILED',
        note: data.note,
      });
      const updated = res?.data || res;

      if (onShowToast) {
        onShowToast(`Zamówienie #${selectedOrder.id} zostało oznaczone jako nieudane!`, 'info');
      }

      setCancelDialogOpen(false);
      reset();

      setSelectedOrder((prev) => ({
        ...prev,
        ...(typeof updated === 'object' ? updated : {}),
        order_status: 'FAILED',
        orderStatus: 'FAILED',
        note: data.note,
      }));

      fetchOrders(page, limit);
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Błąd podczas anulowania zamówienia';
      if (onShowToast) onShowToast(msg, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // Mark as paid
  const handleMarkPaid = async (orderId) => {
    setActionLoading(true);
    try {
      const res = await orderService.updateAdminPaymentStatus(orderId, {
        payment_status: 'PAID',
      });
      const updated = res?.data || res;

      if (onShowToast) {
        onShowToast(`Zamówienie #${orderId} zostało oznaczone jako OPŁACONE!`, 'success');
      }

      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder((prev) => ({
          ...prev,
          ...(typeof updated === 'object' ? updated : {}),
          payment_status: 'PAID',
          paymentStatus: 'PAID',
        }));
      }

      fetchOrders(page, limit);
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Nie udało się zaktualizować statusu płatności';
      if (onShowToast) onShowToast(msg, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const getStepIndex = (status) => {
    if (status === 'FAILED') return -1;
    return ORDER_TIMELINE_STEPS.indexOf(status);
  };

  const handlePrintReceipt = (orderId) => {
    if (onShowToast) {
      onShowToast(`Paragon kuchenny dla zamówienia #${orderId} został wysłany do drukarki termicznej!`, 'success');
    }
  };

  const currentOrderStatus = selectedOrder?.order_status || selectedOrder?.orderStatus;
  const currentPaymentStatus = selectedOrder?.payment_status || selectedOrder?.paymentStatus;
  const currentStatusConfig = ORDER_STATUS_CONFIG[currentOrderStatus] || ORDER_STATUS_CONFIG.PENDING;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
      {/* Status Filter Tabs */}
      <Paper elevation={0} sx={{ borderRadius: 3, border: '1px solid #ECEEF1', bgcolor: '#FFF', p: 0.5 }}>
        <Tabs
          value={activeStatusTab}
          onChange={handleTabChange}
          variant="scrollable"
          scrollButtons="auto"
          allowScrollButtonsMobile
          sx={{
            '& .MuiTabs-indicator': { bgcolor: '#EE4D2D', height: 3, borderRadius: 2 },
            '& .MuiTab-root': {
              textTransform: 'none',
              fontWeight: 700,
              fontSize: '0.85rem',
              color: '#6C757D',
              minHeight: 46,
              '&.Mui-selected': { color: '#EE4D2D' },
            },
          }}
        >
          {STATUS_TABS.map((tab) => (
            <Tab
              key={tab.id}
              value={tab.id}
              label={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                  <span>{tab.label}</span>
                </Box>
              }
            />
          ))}
        </Tabs>
      </Paper>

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
        <Box
          component="form"
          onSubmit={handleSearchSubmit}
          sx={{ flexGrow: 1, minWidth: { xs: '100%', sm: 280, md: 360 }, display: 'flex', gap: 1 }}
        >
          <TextField
            size="small"
            placeholder="Szukaj po numerze zamówienia, nazwisku klienta, telefonie..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            fullWidth
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search size={18} color="#9CA3AF" />
                </InputAdornment>
              ),
              endAdornment: searchInput ? (
                <InputAdornment position="end">
                  <IconButton
                    size="small"
                    onClick={handleClearSearch}
                  >
                    <X size={15} />
                  </IconButton>
                </InputAdornment>
              ) : null,
            }}
          />
          <Button
            type="submit"
            variant="contained"
            size="small"
            sx={{ bgcolor: '#EE4D2D', px: 2, fontWeight: 700, flexShrink: 0, '&:hover': { bgcolor: '#D73211' } }}
          >
            Szukaj
          </Button>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap', width: { xs: '100%', sm: 'auto' } }}>
          <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 600 }}>
            Metoda płatności:
          </Typography>
          <Select
            size="small"
            value={paymentFilter}
            onChange={handlePaymentFilterChange}
            sx={{ minWidth: { xs: 0, sm: 140 }, flex: { xs: '1 1 130px', sm: '0 0 auto' }, bgcolor: '#F9FAFB', fontWeight: 600, fontSize: '0.85rem' }}
          >
            <MenuItem value="ALL">Wszystkie metody</MenuItem>
            <MenuItem value="PAYU">PayU</MenuItem>
            <MenuItem value="MOMO">Portfel MoMo</MenuItem>
            <MenuItem value="ZALOPAY">ZaloPay</MenuItem>
            <MenuItem value="BANKING">Przelew bankowy (QR)</MenuItem>
          </Select>

          <Select
            size="small"
            value={sortBy}
            onChange={handleSortChange}
            sx={{ minWidth: { xs: 0, sm: 140 }, flex: { xs: '1 1 130px', sm: '0 0 auto' }, bgcolor: '#F9FAFB', fontWeight: 600, fontSize: '0.85rem' }}
          >
            <MenuItem value="newest">Najnowsze</MenuItem>
            <MenuItem value="oldest">Najstarsze</MenuItem>
            <MenuItem value="total-desc">Najwyższa kwota</MenuItem>
            <MenuItem value="total-asc">Najniższa kwota</MenuItem>
          </Select>

          <IconButton
            size="small"
            onClick={() => fetchOrders(page, limit)}
            title="Odśwież listę"
            sx={{ bgcolor: '#F3F4F6' }}
          >
            <RefreshCw size={17} />
          </IconButton>
        </Box>
      </Paper>

      {/* Orders Data Table */}
      <Paper elevation={0} sx={{ borderRadius: 3, border: '1px solid #ECEEF1', bgcolor: '#FFF', overflow: 'hidden' }}>
        <TableContainer sx={{ overflowX: 'auto' }}>
          <Table sx={{ minWidth: 860 }}>
            <TableHead sx={{ bgcolor: '#F9FAFB' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 800, color: '#6C757D', py: 1.8 }}>Nr zamówienia</TableCell>
                <TableCell sx={{ fontWeight: 800, color: '#6C757D' }}>Klient i adres</TableCell>
                <TableCell sx={{ fontWeight: 800, color: '#6C757D' }}>Zamówione dania</TableCell>
                <TableCell sx={{ fontWeight: 800, color: '#6C757D' }}>Płatność</TableCell>
                <TableCell sx={{ fontWeight: 800, color: '#6C757D' }}>Kwota całkowita</TableCell>
                <TableCell sx={{ fontWeight: 800, color: '#6C757D' }}>Status</TableCell>
                <TableCell align="right" sx={{ fontWeight: 800, color: '#6C757D' }}>
                  Akcje
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} sx={{ textAlign: 'center', py: 6 }}>
                    <CircularProgress size={32} sx={{ color: '#EE4D2D', mb: 1 }} />
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      Ładowanie listy zamówień...
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : orders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} sx={{ textAlign: 'center', py: 6 }}>
                    <Typography variant="body1" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                      Nie znaleziono zamówień pasujących do wybranych filtrów.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                orders.map((order) => {
                  const oStatus = order.order_status || order.orderStatus || 'PENDING';
                  const pStatus = order.payment_status || order.paymentStatus || 'PENDING';
                  const statusCfg = ORDER_STATUS_CONFIG[oStatus] || ORDER_STATUS_CONFIG.PENDING;
                  const payCfg = PAYMENT_STATUS_CONFIG[pStatus] || PAYMENT_STATUS_CONFIG.PENDING;
                  const orderCode = order.order_code || order.orderCode || `ORD-${order.id}`;

                  const itemsCount =
                    order.items_count !== undefined
                      ? order.items_count
                      : order.items
                      ? order.items.reduce((s, it) => s + (it.quantity || 1), 0)
                      : 0;

                  return (
                    <TableRow
                      key={order.id}
                      hover
                      sx={{
                        cursor: 'pointer',
                        bgcolor: selectedOrder?.id === order.id ? '#FFF9F7' : 'inherit',
                      }}
                      onClick={() => handleInspectOrder(order)}
                    >
                      <TableCell sx={{ py: 2 }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#1F2226' }}>
                          {orderCode}
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.4 }}>
                          <Clock size={12} color="#8C93A0" />
                          <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                            {order.created_at || order.createdAt
                              ? new Date(order.created_at || order.createdAt).toLocaleString('pl-PL')
                              : 'Przed chwilą'}
                          </Typography>
                        </Box>
                      </TableCell>

                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 700, color: '#1F2226' }}>
                          {order.customer_name || order.customerName}
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#EE4D2D', fontWeight: 700, display: 'block' }}>
                          {order.customer_phone || order.customerPhone}
                        </Typography>
                        <Typography
                          variant="caption"
                          sx={{
                            color: 'text.secondary',
                            display: '-webkit-box',
                            WebkitLineClamp: 1,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                            maxWidth: 240,
                          }}
                        >
                          {order.delivery_address || order.deliveryAddress}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 700, color: '#1F2226' }}>
                          {itemsCount} {itemsCount === 1 ? 'danie' : 'dań'}
                        </Typography>
                        {order.items_summary && (
                          <Typography
                            variant="caption"
                            sx={{
                              color: 'text.secondary',
                              display: '-webkit-box',
                              WebkitLineClamp: 1,
                              WebkitBoxOrient: 'vertical',
                              overflow: 'hidden',
                              maxWidth: 180,
                            }}
                          >
                            {order.items_summary}
                          </Typography>
                        )}
                      </TableCell>

                      <TableCell>
                        <Chip
                          label={order.payment_method || order.paymentMethod || 'PAYU'}
                          size="small"
                          sx={{
                            fontWeight: 800,
                            fontSize: '0.72rem',
                            bgcolor: '#F3F4F6',
                            color: '#1F2226',
                            mb: 0.5,
                          }}
                        />
                        <Box>
                          <Chip
                            label={payCfg.label}
                            size="small"
                            sx={{
                              height: 18,
                              fontSize: '0.68rem',
                              fontWeight: 800,
                              bgcolor: payCfg.bg,
                              color: payCfg.color,
                            }}
                          />
                        </Box>
                      </TableCell>

                      <TableCell>
                        <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#EE4D2D' }}>
                          {formatVND(order.total_amount ?? order.totalAmount ?? 0)}
                        </Typography>
                        {(order.voucher_code || order.voucherCode) && (
                          <Typography variant="caption" sx={{ color: '#00B14F', fontWeight: 700, display: 'block' }}>
                            Kupon: {order.voucher_code || order.voucherCode}
                          </Typography>
                        )}
                      </TableCell>

                      <TableCell>
                        <Chip
                          label={statusCfg.label}
                          size="small"
                          sx={{
                            bgcolor: statusCfg.bg,
                            color: statusCfg.color,
                            fontWeight: 800,
                            fontSize: '0.74rem',
                          }}
                        />
                      </TableCell>

                      <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                          {statusCfg.nextStatus && (
                            <Button
                              size="small"
                              variant="contained"
                              disabled={actionLoading}
                              onClick={() => handleAdvanceOrderStatus(order.id, statusCfg.nextStatus)}
                              sx={{
                                bgcolor: '#EE4D2D',
                                fontSize: '0.74rem',
                                py: 0.4,
                                px: 1.5,
                                '&:hover': { bgcolor: '#D73211' },
                              }}
                            >
                              {statusCfg.nextLabel}
                            </Button>
                          )}
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => handleInspectOrder(order)}
                            sx={{
                              borderColor: '#E2E8F0',
                              color: '#4A5568',
                              fontSize: '0.74rem',
                              py: 0.4,
                              px: 1.2,
                              '&:hover': { bgcolor: '#F8FAFC', borderColor: '#CBD5E1' },
                            }}
                          >
                            Szczegóły
                          </Button>
                        </Box>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Pagination */}
        {pagination.total > 0 && (
          <Box
            sx={{
              p: 2,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderTop: '1px solid #ECEEF1',
              flexWrap: 'wrap',
              gap: 2,
            }}
          >
            <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 600 }}>
              Wyświetlanie{' '}
              <strong style={{ color: '#1F2226' }}>
                {(page - 1) * limit + 1} - {Math.min(page * limit, pagination.total)}
              </strong>{' '}
              z <strong style={{ color: '#1F2226' }}>{pagination.total}</strong> zamówień
            </Typography>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
              <Select
                size="small"
                value={limit}
                onChange={handleLimitChange}
                sx={{ height: 36, fontSize: '0.82rem', fontWeight: 600 }}
              >
                <MenuItem value={5}>5 / strona</MenuItem>
                <MenuItem value={10}>10 / strona</MenuItem>
                <MenuItem value={20}>20 / strona</MenuItem>
                <MenuItem value={50}>50 / strona</MenuItem>
              </Select>

              <Pagination
                count={pagination.totalPages}
                page={page}
                onChange={handlePageChange}
                color="primary"
                shape="rounded"
                size={isMobile ? 'small' : 'medium'}
                siblingCount={isMobile ? 0 : 1}
                showFirstButton={!isMobile}
                showLastButton={!isMobile}
                disabled={loading}
                sx={{
                  '& .MuiPaginationItem-root.Mui-selected': {
                    bgcolor: '#EE4D2D',
                    color: '#fff',
                    '&:hover': { bgcolor: '#D73211' },
                  },
                }}
              />
            </Box>
          </Box>
        )}
      </Paper>

      {/* Slide-Over Order Detail Drawer */}
      <Drawer
        anchor="right"
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        PaperProps={{
          sx: {
            width: { xs: '100%', sm: 480, md: 540 },
            p: 0,
            bgcolor: '#F8FAFC',
          },
        }}
      >
        {selectedOrder && (
          <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            {/* Drawer Header */}
            <Box
              sx={{
                p: 2.5,
                bgcolor: '#FFF',
                borderBottom: '1px solid #ECEEF1',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 800, color: '#1F2226' }}>
                  {selectedOrder.order_code || selectedOrder.orderCode || `ORD-${selectedOrder.id}`}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  Data zamówienia:{' '}
                  {selectedOrder.created_at || selectedOrder.createdAt
                    ? new Date(selectedOrder.created_at || selectedOrder.createdAt).toLocaleString('pl-PL')
                    : 'Przed chwilą'}
                </Typography>
              </Box>
              <IconButton onClick={() => setSelectedOrder(null)} size="small">
                <X size={20} />
              </IconButton>
            </Box>

            {/* Drawer Body (Scrollable) */}
            <Box sx={{ flexGrow: 1, overflowY: 'auto', p: 2.5, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              {detailLoading && (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
                  <CircularProgress size={24} sx={{ color: '#EE4D2D' }} />
                </Box>
              )}

              {/* Stepper Progress */}
              <Paper elevation={0} sx={{ p: 2, borderRadius: 2.5, bgcolor: '#FFF', border: '1px solid #ECEEF1' }}>
                <Typography variant="caption" sx={{ fontWeight: 800, color: '#6C757D', display: 'block', mb: 1.5, textTransform: 'uppercase' }}>
                  Postęp zamówienia
                </Typography>
                {currentOrderStatus === 'FAILED' ? (
                  <Box sx={{ p: 2, bgcolor: '#FEE2E2', borderRadius: 2, color: '#DC2626' }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                      Zamówienie nieudane / anulowane
                    </Typography>
                    <Typography variant="body2" sx={{ mt: 0.5 }}>
                      Powód: {selectedOrder.note || 'Płatność nieudana lub anulowana'}
                    </Typography>
                  </Box>
                ) : (
                  <Stepper activeStep={getStepIndex(currentOrderStatus)} alternativeLabel>
                    {ORDER_TIMELINE_STEPS.map((step) => (
                      <Step key={step}>
                        <StepLabel
                          sx={{
                            '& .MuiStepLabel-label': {
                              fontSize: '0.72rem',
                              fontWeight: 700,
                              color: '#6C757D',
                            },
                          }}
                        >
                          {ORDER_STATUS_CONFIG[step]?.label || step}
                        </StepLabel>
                      </Step>
                    ))}
                  </Stepper>
                )}
              </Paper>

              {/* Customer & Delivery Card */}
              <Paper elevation={0} sx={{ p: 2, borderRadius: 2.5, bgcolor: '#FFF', border: '1px solid #ECEEF1' }}>
                <Typography variant="caption" sx={{ fontWeight: 800, color: '#6C757D', display: 'block', mb: 1.5, textTransform: 'uppercase' }}>
                  Klient i dostawa
                </Typography>

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <User size={18} color="#EE4D2D" />
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 800 }}>
                        {selectedOrder.customer_name || selectedOrder.customerName}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        ID klienta: CUST-{selectedOrder.id}
                      </Typography>
                    </Box>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Phone size={18} color="#EE4D2D" />
                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#EE4D2D' }}>
                      {selectedOrder.customer_phone || selectedOrder.customerPhone}
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
                    <MapPin size={18} color="#EE4D2D" style={{ marginTop: 2 }} />
                    <Box>
                      <Typography variant="body2" sx={{ color: '#4A5568', lineHeight: 1.4 }}>
                        {selectedOrder.delivery_address || selectedOrder.deliveryAddress}
                      </Typography>
                    </Box>
                  </Box>

                  {selectedOrder.note && currentOrderStatus !== 'CANCELLED' && (
                    <Box sx={{ bgcolor: '#FFFBEB', p: 1.5, borderRadius: 2, border: '1px dashed #FDE68A' }}>
                      <Typography variant="caption" sx={{ fontWeight: 700, color: '#B45309', display: 'block' }}>
                        Uwagi klienta:
                      </Typography>
                      <Typography variant="body2" sx={{ color: '#92400E', fontSize: '0.85rem' }}>
                        &ldquo;{selectedOrder.note}&rdquo;
                      </Typography>
                    </Box>
                  )}
                </Box>
              </Paper>

              {/* Items List */}
              <Paper elevation={0} sx={{ p: 2, borderRadius: 2.5, bgcolor: '#FFF', border: '1px solid #ECEEF1' }}>
                <Typography variant="caption" sx={{ fontWeight: 800, color: '#6C757D', display: 'block', mb: 1.5, textTransform: 'uppercase' }}>
                  Zamówione pozycje ({selectedOrder.items?.length || 0})
                </Typography>

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  {selectedOrder.items && selectedOrder.items.length > 0 ? (
                    selectedOrder.items.map((item, idx) => (
                      <Box
                        key={item.id || idx}
                        sx={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'flex-start',
                          pb: 1.25,
                          borderBottom: idx < selectedOrder.items.length - 1 ? '1px solid #F1F5F9' : 'none',
                        }}
                      >
                        <Box sx={{ flexGrow: 1, pr: 2 }}>
                          <Typography variant="body2" sx={{ fontWeight: 800, color: '#1F2226' }}>
                            <span style={{ color: '#EE4D2D', marginRight: 6 }}>{item.quantity}x</span>
                            {item.product_name || item.name}
                          </Typography>
                          {(item.selected_modifiers_text || item.modifiers) && (
                            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.25 }}>
                              {item.selected_modifiers_text || item.modifiers}
                            </Typography>
                          )}
                        </Box>
                        <Typography variant="body2" sx={{ fontWeight: 800, color: '#1F2226', whiteSpace: 'nowrap' }}>
                          {formatVND((item.unit_price || item.unitPrice || 0) * item.quantity)}
                        </Typography>
                      </Box>
                    ))
                  ) : (
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      Brak szczegółów pozycji.
                    </Typography>
                  )}
                </Box>

                <Divider sx={{ my: 2 }} />

                {/* Price Breakdown */}
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.8 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      Suma częściowa:
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                      {formatVND(selectedOrder.subtotal || 0)}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      Koszt dostawy:
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                      {(selectedOrder.shipping_fee || selectedOrder.shippingFee) === 0
                        ? 'GRATIS'
                        : formatVND(selectedOrder.shipping_fee || selectedOrder.shippingFee || 0)}
                    </Typography>
                  </Box>
                  {(selectedOrder.discount_amount || selectedOrder.discountAmount) > 0 && (
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', color: '#00B14F' }}>
                      <Typography variant="body2">
                        Rabat ({selectedOrder.voucher_code || selectedOrder.voucherCode}):
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 800 }}>
                        -{formatVND(selectedOrder.discount_amount || selectedOrder.discountAmount)}
                      </Typography>
                    </Box>
                  )}
                  <Divider sx={{ my: 1 }} />
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 900 }}>
                      Razem:
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 900, color: '#EE4D2D' }}>
                      {formatVND(selectedOrder.total_amount ?? selectedOrder.totalAmount ?? 0)}
                    </Typography>
                  </Box>
                </Box>
              </Paper>
            </Box>

            {/* Drawer Footer Actions */}
            <Box
              sx={{
                p: { xs: 2, sm: 2.5 },
                bgcolor: '#FFF',
                borderTop: '1px solid #ECEEF1',
                display: 'flex',
                flexDirection: 'column',
                gap: 1.5,
              }}
            >
              <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 1.5 }}>
                {currentStatusConfig.nextStatus && (
                  <Button
                    fullWidth
                    variant="contained"
                    disabled={actionLoading}
                    onClick={() => handleAdvanceOrderStatus(selectedOrder.id, currentStatusConfig.nextStatus)}
                    sx={{ bgcolor: '#EE4D2D', fontWeight: 800, py: 1.2, '&:hover': { bgcolor: '#D73211' } }}
                  >
                    {currentStatusConfig.nextLabel}
                  </Button>
                )}
                <Button
                  variant="outlined"
                  fullWidth={isMobile}
                  onClick={() => handlePrintReceipt(selectedOrder.id)}
                  startIcon={<Printer size={16} />}
                  sx={{ borderColor: '#E2E8F0', color: '#4A5568', fontWeight: 700, px: 2, flexShrink: 0 }}
                >
                  Drukuj paragon
                </Button>
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
                {currentPaymentStatus !== 'PAID' ? (
                  <Button
                    size="small"
                    disabled={actionLoading}
                    onClick={() => handleMarkPaid(selectedOrder.id)}
                    sx={{ color: '#00B14F', fontWeight: 700 }}
                  >
                    Oznacz jako opłacone
                  </Button>
                ) : (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: '#00B14F' }}>
                    <CheckCircle size={16} />
                    <Typography variant="caption" sx={{ fontWeight: 800 }}>
                      Opłacone ({selectedOrder.payment_method || 'PAYU'})
                    </Typography>
                  </Box>
                )}

                {currentOrderStatus !== 'FAILED' && currentOrderStatus !== 'COMPLETED' && (
                  <Button
                    size="small"
                    color="error"
                    disabled={actionLoading}
                    onClick={() => {
                      reset({ note: '' });
                      setCancelDialogOpen(true);
                    }}
                    startIcon={<Ban size={14} />}
                    sx={{ fontWeight: 700, ml: 'auto' }}
                  >
                    Anuluj zamówienie
                  </Button>
                )}
              </Box>
            </Box>
          </Box>
        )}
      </Drawer>

      {/* Cancel Order Confirmation Modal with Zod Validation */}
      <Dialog
        open={cancelDialogOpen}
        onClose={() => setCancelDialogOpen(false)}
        maxWidth="sm"
        fullWidth
        fullScreen={isMobile}
      >
        <Box component="form" onSubmit={handleSubmit(onSubmitCancel)}>
          <DialogTitle sx={{ fontWeight: 800, color: '#DC2626' }}>
            Potwierdź anulowanie zamówienia #{selectedOrder?.order_code || selectedOrder?.orderCode || selectedOrder?.id}
          </DialogTitle>
          <DialogContent>
            <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
              Czy na pewno chcesz anulować to zamówienie? Podaj powód anulowania, aby powiadomić klienta i zapisać informację w systemie.
            </Typography>

            <Typography variant="caption" sx={{ fontWeight: 700, color: '#4A5568', display: 'block', mb: 1 }}>
              Szybkie powody anulowania:
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.8, mb: 2 }}>
              {QUICK_CANCEL_REASONS.map((reason, idx) => (
                <Chip
                  key={idx}
                  label={reason}
                  size="small"
                  clickable
                  onClick={() => setValue('note', reason, { shouldValidate: true })}
                  sx={{
                    bgcolor: '#F3F4F6',
                    fontSize: '0.75rem',
                    '&:hover': { bgcolor: '#FEE2E2', color: '#DC2626' },
                  }}
                />
              ))}
            </Box>

            <TextField
              fullWidth
              multiline
              rows={3}
              label="Powód anulowania *"
              placeholder="Wpisz szczegółowy powód (minimum 3 znaki)..."
              {...register('note')}
              error={Boolean(errors.note)}
              helperText={errors.note?.message}
            />
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button
              onClick={() => setCancelDialogOpen(false)}
              sx={{ color: '#6C757D', fontWeight: 700 }}
              disabled={isSubmitting}
            >
              Zamknij
            </Button>
            <Button
              type="submit"
              variant="contained"
              color="error"
              sx={{ fontWeight: 800 }}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Anulowanie...' : 'Potwierdź anulowanie'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Box>
  );
}
