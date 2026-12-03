import { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Chip,
  Button,
  ToggleButtonGroup,
  ToggleButton,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Avatar,
  Tooltip,
  CircularProgress,
} from '@mui/material';
import {
  TrendingUp,
  ShoppingBag,
  Receipt,
  Clock,
  ArrowUpRight,
  ChevronRight,
  Flame,
  CheckCircle2,
} from 'lucide-react';
const formatVND = (amount) =>
  new Intl.NumberFormat('pl-PL', { maximumFractionDigits: 2 }).format(Number(amount || 0)) + ' PLN';
import { ORDER_STATUS_CONFIG } from '../../constants/orderStatus';
import { updateAdminOrderStatus } from '../../services/orderService';
import apiClient from '../../services/apiClient';

export default function DashboardOverview({
  onNavigateTab,
  onInspectOrder,
}) {
  const [timeframe, setTimeframe] = useState('today');
  const [hoveredBarIdx, setHoveredBarIdx] = useState(null);
  const [backendData, setBackendData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch Dashboard data from Backend API
  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      const res = await apiClient.get('/admin/dashboard', { params: { timeframe } });
      if (res?.data) {
        setBackendData(res.data);
      }
    } catch {
      // handled silently
    } finally {
      setLoading(false);
    }
  }, [timeframe]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const handleAdvanceOrderStatus = async (orderId, nextStatus) => {
    try {
      await updateAdminOrderStatus(orderId, { order_status: nextStatus });
      fetchDashboard();
    } catch {
      // handled silently
    }
  };

  const kpi = backendData?.kpis || {
    totalRevenue: 0,
    revenueDelta: '0%',
    totalOrders: 0,
    ordersDelta: '0%',
    averageOrderValue: 0,
    aovDelta: '0%',
    avgPrepDeliveryTime: '',
    onTimeRate: '',
  };

  const chartSeries = backendData?.chartSeries || [];
  const maxRevenue = Math.max(1, ...chartSeries.map((d) => d.revenue || 0));

  const statusKeys = ['PENDING', 'CONFIRM', 'COMPLETED', 'FAILED'];
  const totalOrdersCount = kpi.totalOrders || 1;

  const topDishes = (backendData?.topDishes || []).map((d) => ({
    id: d.id,
    name: d.name,
    price: d.price,
    image: d.image_url,
    soldCount: `${d.total_quantity_sold || 0} szt.`,
    rating: 5.0,
  }));

  const recentOrders = backendData?.recentOrders || [];

  const statCards = [
    {
      title: 'Przychód brutto',
      value: formatVND(kpi.totalRevenue),
      delta: kpi.revenueDelta,
      icon: TrendingUp,
      accent: '#EE4D2D',
      bg: '#FFF1ED',
    },
    {
      title: 'Liczba zamówień',
      value: (kpi.totalOrders || 0).toLocaleString('pl-PL'),
      delta: kpi.ordersDelta,
      icon: ShoppingBag,
      accent: '#2563EB',
      bg: '#EFF6FF',
    },
    {
      title: 'Śr. wartość zamówienia',
      value: formatVND(kpi.averageOrderValue),
      delta: kpi.aovDelta,
      icon: Receipt,
      accent: '#00B14F',
      bg: '#E6F9EE',
    },
    {
      title: 'Śr. czas dostawy',
      value: kpi.avgPrepDeliveryTime,
      delta: kpi.onTimeRate,
      icon: Clock,
      accent: '#D97706',
      bg: '#FEF3C7',
    },
  ];

  if (loading && !backendData) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 350 }}>
        <CircularProgress sx={{ color: '#EE4D2D' }} />
      </Box>
    );
  }

  const peakItem = chartSeries.reduce(
    (max, item) => ((item.revenue || 0) > (max.revenue || 0) ? item : max),
    chartSeries[0] || { label: 'N/A', revenue: 0 }
  );

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Section Header & Timeframe Switch */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
          flexDirection: { xs: 'column', sm: 'row' },
          gap: 2,
        }}
      >
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 900, color: '#1F2226' }}>
            Wyniki restauracji
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Statystyki przychodów, zamówień i wydajności kuchni w czasie rzeczywistym
          </Typography>
        </Box>

        <ToggleButtonGroup
          value={timeframe}
          exclusive
          onChange={(_, val) => val && setTimeframe(val)}
          size="small"
          sx={{
            bgcolor: '#FFF',
            border: '1px solid #ECEEF1',
            borderRadius: 2.5,
            p: 0.4,
            width: { xs: '100%', sm: 'auto' },
            flexWrap: 'wrap',
            '& .MuiToggleButton-root': {
              flex: { xs: 1, sm: 'initial' },
              border: 'none',
              borderRadius: '8px !important',
              px: { xs: 1.25, sm: 2 },
              py: 0.6,
              fontWeight: 700,
              fontSize: { xs: '0.75rem', sm: '0.8rem' },
              whiteSpace: 'nowrap',
              color: '#6C757D',
              '&.Mui-selected': {
                bgcolor: '#EE4D2D',
                color: '#FFF',
                '&:hover': { bgcolor: '#D73211' },
              },
            },
          }}
        >
          <ToggleButton value="today">Dzisiaj</ToggleButton>
          <ToggleButton value="7d">Ostatnie 7 dni</ToggleButton>
          <ToggleButton value="30d">Ostatnie 30 dni</ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {/* KPI Cards Row */}
      <Grid container spacing={2.5}>
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Grid size={{ xs: 12, sm: 6, lg: 3 }} key={card.title}>
              <Paper
                elevation={0}
                sx={{
                  p: 2.5,
                  borderRadius: 3,
                  border: '1px solid #ECEEF1',
                  bgcolor: '#FFF',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 1.5,
                  transition: 'all 0.2s',
                  '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 8px 20px rgba(0,0,0,0.04)' },
                }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1 }}>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                      {card.title}
                    </Typography>
                    <Typography variant="h5" sx={{ fontWeight: 900, color: '#1F2226', mt: 0.5, fontSize: { xs: '1.25rem', sm: '1.5rem' }, wordBreak: 'break-word' }}>
                      {card.value}
                    </Typography>
                  </Box>
                  <Box
                    sx={{
                      width: 44,
                      height: 44,
                      borderRadius: 2.5,
                      bgcolor: card.bg,
                      color: card.accent,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Icon size={22} />
                  </Box>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <ArrowUpRight size={15} color="#00B14F" />
                  <Typography variant="caption" sx={{ color: '#00B14F', fontWeight: 700 }}>
                    {card.delta}
                  </Typography>
                </Box>
              </Paper>
            </Grid>
          );
        })}
      </Grid>

      {/* Middle Row: Revenue Chart + Order Status Breakdown */}
      <Grid container spacing={2.5}>
        {/* Revenue Bar Chart */}
        <Grid size={{ xs: 12, lg: 8 }}>
          <Paper
            elevation={0}
            sx={{
              p: { xs: 2, sm: 3 },
              borderRadius: 3,
              border: '1px solid #ECEEF1',
              bgcolor: '#FFF',
              height: '100%',
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 1 }}>
              <Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#1F2226' }}>
                  Przychody i liczba zamówień
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  Najedź na słupek, aby sprawdzić przychód i zrealizowane zamówienia
                </Typography>
              </Box>
              {peakItem && (
                <Chip
                  icon={<Flame size={14} color="#EE4D2D" />}
                  label={`Szczyt: ${peakItem.label}`}
                  size="small"
                  sx={{ bgcolor: '#FFF5F2', color: '#EE4D2D', fontWeight: 700 }}
                />
              )}
            </Box>

            {/* Bar Chart Area */}
            {chartSeries.length === 0 ? (
              <Box sx={{ height: 230, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  Brak danych o zamówieniach dla wybranego okresu.
                </Typography>
              </Box>
            ) : (
              <Box sx={{ overflowX: 'auto', pb: 0.5 }}>
                <Box sx={{ minWidth: Math.max(360, chartSeries.length * 46) }}>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'flex-end',
                    justifyContent: 'space-between',
                    gap: { xs: 1, sm: 2 },
                    height: 230,
                    pt: 4,
                    pb: 1,
                    px: { xs: 0.5, sm: 2 },
                    borderBottom: '1px solid #ECEEF1',
                    position: 'relative',
                    backgroundImage:
                      'repeating-linear-gradient(to top, transparent, transparent 44px, #F3F4F6 44px, #F3F4F6 45px)',
                  }}
                >
                  {chartSeries.map((item, idx) => {
                    const heightPercent = maxRevenue > 0
                      ? Math.max(12, Math.round(((item.revenue || 0) / maxRevenue) * 100))
                      : 12;
                    const isPeak = item.revenue === maxRevenue && maxRevenue > 0;
                    const isHovered = hoveredBarIdx === idx;

                    return (
                      <Tooltip
                        key={item.label}
                        arrow
                        placement="top"
                        title={
                          <Box sx={{ p: 0.5 }}>
                            <Typography variant="caption" sx={{ fontWeight: 800, display: 'block' }}>
                              {item.label}
                            </Typography>
                            <Typography variant="caption" sx={{ display: 'block' }}>
                              Przychód: {formatVND(item.revenue)}
                            </Typography>
                            <Typography variant="caption" sx={{ display: 'block', color: '#FFB800' }}>
                              Zamówienia: {item.orders}
                            </Typography>
                          </Box>
                        }
                      >
                        <Box
                          onMouseEnter={() => setHoveredBarIdx(idx)}
                          onMouseLeave={() => setHoveredBarIdx(null)}
                          sx={{
                            flex: 1,
                            height: '100%',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'flex-end',
                            alignItems: 'center',
                            cursor: 'pointer',
                          }}
                        >
                          <Typography
                            variant="caption"
                            sx={{
                              fontSize: '0.68rem',
                              fontWeight: 700,
                              color: isHovered || isPeak ? '#EE4D2D' : '#8C93A0',
                              mb: 0.75,
                              opacity: isHovered || isPeak ? 1 : 0.75,
                            }}
                          >
                            {(item.revenue || 0) >= 1000000
                              ? `${Math.round((item.revenue || 0) / 1000000)}M`
                              : `${Math.round((item.revenue || 0) / 1000)}K`}
                          </Typography>
                          <Box
                            sx={{
                              width: '100%',
                              maxWidth: 46,
                              height: `${heightPercent}%`,
                              borderRadius: '8px 8px 4px 4px',
                              background: isPeak
                                ? 'linear-gradient(180deg, #EE4D2D 0%, #FF7A59 100%)'
                                : isHovered
                                ? 'linear-gradient(180deg, #EE4D2D 0%, #FFA38E 100%)'
                                : 'linear-gradient(180deg, #FF9982 0%, #FFD6CC 100%)',
                              transition: 'all 0.25s ease',
                              transform: isHovered ? 'scaleY(1.03)' : 'none',
                              transformOrigin: 'bottom',
                            }}
                          />
                        </Box>
                      </Tooltip>
                    );
                  })}
                </Box>

                {/* X-axis Labels */}
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: { xs: 1, sm: 2 },
                    px: { xs: 0.5, sm: 2 },
                    pt: 1.25,
                  }}
                >
                  {chartSeries.map((item) => (
                    <Typography
                      key={item.label}
                      variant="caption"
                      sx={{ flex: 1, textAlign: 'center', fontWeight: 700, color: '#6C757D' }}
                    >
                      {item.label}
                    </Typography>
                  ))}
                </Box>
                </Box>
              </Box>
            )}
          </Paper>
        </Grid>

        {/* Order Status Breakdown */}
        <Grid size={{ xs: 12, lg: 4 }}>
          <Paper
            elevation={0}
            sx={{
              p: { xs: 2, sm: 3 },
              borderRadius: 3,
              border: '1px solid #ECEEF1',
              bgcolor: '#FFF',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2.5 }}>
              <Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#1F2226' }}>
                  Kolejka zamówień
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  {totalOrdersCount} zamówień w okresie
                </Typography>
              </Box>
              <Button
                size="small"
                endIcon={<ChevronRight size={16} />}
                onClick={() => onNavigateTab('orders')}
                sx={{ color: '#EE4D2D', fontWeight: 700, px: 1 }}
              >
                Zarządzaj
              </Button>
            </Box>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, flexGrow: 1, justifyContent: 'center' }}>
              {statusKeys.map((key) => {
                const cfg = ORDER_STATUS_CONFIG[key] || { label: key, color: '#6C757D' };
                const backendMatch = backendData?.orderStatusBreakdown?.find((s) => s.status === key);
                const count = backendMatch ? backendMatch.count : 0;
                const percent = Math.round((count / (totalOrdersCount || 1)) * 100);
                return (
                  <Box key={key}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.6 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Box sx={{ width: 9, height: 9, borderRadius: '50%', bgcolor: cfg.color }} />
                        <Typography variant="body2" sx={{ fontWeight: 700, color: '#1F2226', fontSize: '0.84rem' }}>
                          {cfg.label}
                        </Typography>
                      </Box>
                      <Typography variant="caption" sx={{ fontWeight: 800, color: '#6C757D' }}>
                        {count} ({percent}%)
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={percent}
                      sx={{
                        height: 7,
                        borderRadius: 4,
                        bgcolor: '#F3F4F6',
                        '& .MuiLinearProgress-bar': {
                          bgcolor: cfg.color,
                          borderRadius: 4,
                        },
                      }}
                    />
                  </Box>
                );
              })}
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Bottom Row: Recent Live Orders + Top Selling Dishes */}
      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, lg: 7 }}>
          <Paper
            elevation={0}
            sx={{
              borderRadius: 3,
              border: '1px solid #ECEEF1',
              bgcolor: '#FFF',
              overflow: 'hidden',
            }}
          >
            <Box
              sx={{
                px: { xs: 2, sm: 3 },
                py: 2.2,
                borderBottom: '1px solid #ECEEF1',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 1.5,
              }}
            >
              <Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#1F2226' }}>
                  Nowe i aktywne zamówienia
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  Szybka zmiana statusu zamówień bezpośrednio z panelu
                </Typography>
              </Box>
              <Button
                size="small"
                endIcon={<ChevronRight size={16} />}
                onClick={() => onNavigateTab('orders')}
                sx={{ color: '#EE4D2D', fontWeight: 700 }}
              >
                Wszystkie zamówienia
              </Button>
            </Box>

            <TableContainer sx={{ overflowX: 'auto' }}>
              <Table size="small" sx={{ minWidth: 600 }}>
                <TableHead sx={{ bgcolor: '#F9FAFB' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 800, color: '#6C757D', py: 1.5 }}>Zamówienie</TableCell>
                    <TableCell sx={{ fontWeight: 800, color: '#6C757D' }}>Klient</TableCell>
                    <TableCell sx={{ fontWeight: 800, color: '#6C757D' }}>Razem</TableCell>
                    <TableCell sx={{ fontWeight: 800, color: '#6C757D' }}>Status</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 800, color: '#6C757D' }}>
                      Szybka akcja
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {recentOrders.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                        Brak zarejestrowanych zamówień.
                      </TableCell>
                    </TableRow>
                  ) : (
                    recentOrders.slice(0, 5).map((order) => {
                      const statusCfg = ORDER_STATUS_CONFIG[order.order_status] || {
                        label: order.order_status,
                        color: '#6C757D',
                        bg: '#F3F4F6',
                      };
                      return (
                        <TableRow
                          key={order.id}
                          hover
                          sx={{ cursor: 'pointer', '&:last-child td': { borderBottom: 0 } }}
                          onClick={() => onInspectOrder && onInspectOrder(order)}
                        >
                          <TableCell sx={{ py: 1.6 }}>
                            <Typography variant="body2" sx={{ fontWeight: 800, color: '#1F2226' }}>
                              {order.order_code || `ORD-${order.id}`}
                            </Typography>
                            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                              {order.createdAtFormatted || order.created_at}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" sx={{ fontWeight: 700 }}>
                              {order.customer_name}
                            </Typography>
                            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                              {order.total_items || 1} poz. · {order.payment_method}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" sx={{ fontWeight: 800, color: '#EE4D2D' }}>
                              {formatVND(order.total_amount)}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={statusCfg.label}
                              size="small"
                              sx={{
                                bgcolor: statusCfg.bg,
                                color: statusCfg.color,
                                fontWeight: 800,
                                fontSize: '0.73rem',
                              }}
                            />
                          </TableCell>
                          <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                            {statusCfg.nextStatus ? (
                              <Button
                                size="small"
                                variant="outlined"
                                onClick={() => handleAdvanceOrderStatus(order.id, statusCfg.nextStatus)}
                                sx={{
                                  borderColor: '#EE4D2D',
                                  color: '#EE4D2D',
                                  fontSize: '0.74rem',
                                  py: 0.4,
                                  px: 1.25,
                                  '&:hover': { bgcolor: '#FFF5F2', borderColor: '#D73211', boxShadow: 'none' },
                                }}
                              >
                                {statusCfg.nextLabel}
                              </Button>
                            ) : (
                              <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, color: '#00B14F' }}>
                                <CheckCircle2 size={15} />
                                <Typography variant="caption" sx={{ fontWeight: 700 }}>
                                  Gotowe
                                </Typography>
                              </Box>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>

        {/* Top Selling Dishes */}
        <Grid size={{ xs: 12, lg: 5 }}>
          <Paper
            elevation={0}
            sx={{
              borderRadius: 3,
              border: '1px solid #ECEEF1',
              bgcolor: '#FFF',
              p: { xs: 2, sm: 3 },
              height: '100%',
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2.2, flexWrap: 'wrap', gap: 1 }}>
              <Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#1F2226' }}>
                  Najlepiej sprzedające się dania
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  Najpopularniejsze pozycje według zamówień klientów
                </Typography>
              </Box>
              <Button
                size="small"
                endIcon={<ChevronRight size={16} />}
                onClick={() => onNavigateTab('menu')}
                sx={{ color: '#EE4D2D', fontWeight: 700 }}
              >
                Menu
              </Button>
            </Box>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {topDishes.length === 0 ? (
                <Box sx={{ py: 3, textAlign: 'center', color: 'text.secondary' }}>
                  <Typography variant="body2">Brak zarejestrowanej sprzedaży dań.</Typography>
                </Box>
              ) : (
                topDishes.map((dish, idx) => (
                  <Box
                    key={dish.id}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1.75,
                      p: 1.2,
                      borderRadius: 2.5,
                      bgcolor: idx === 0 ? '#FFF9F7' : '#F9FAFB',
                      border: idx === 0 ? '1px solid #FFE2DA' : '1px solid transparent',
                    }}
                  >
                    <Typography
                      variant="subtitle2"
                      sx={{
                        width: 22,
                        fontWeight: 900,
                        color: idx === 0 ? '#EE4D2D' : '#8C93A0',
                        textAlign: 'center',
                      }}
                    >
                      #{idx + 1}
                    </Typography>
                    <Avatar
                      src={dish.image}
                      variant="rounded"
                      sx={{ width: 46, height: 46, borderRadius: 2 }}
                    />
                    <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: '#1F2226' }} noWrap>
                        {dish.name}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        Sprzedano: <strong>{dish.soldCount}</strong>
                      </Typography>
                    </Box>
                    <Typography variant="body2" sx={{ fontWeight: 800, color: '#EE4D2D', whiteSpace: 'nowrap' }}>
                      {formatVND(dish.price)}
                    </Typography>
                  </Box>
                ))
              )}
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
