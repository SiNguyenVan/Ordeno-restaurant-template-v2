const adminRepository = require('../repositories/admin.repository');
const { ORDER_STATUSES } = require('../constants/enums');

class AdminService {
  calculateDelta(current, previous) {
    if (!previous || previous === 0) {
      return current > 0 ? '+100%' : '0%';
    }
    const percent = Math.round(((current - previous) / previous) * 1000) / 10;
    const sign = percent >= 0 ? '+' : '';
    return `${sign}${percent}%`;
  }

  formatTimeRelative(createdAt) {
    try {
      const created = new Date(createdAt);
      const now = new Date();
      const diffMs = Math.max(0, now - created);
      const diffMins = Math.floor(diffMs / (1000 * 60));

      if (diffMins < 1) return 'Just now';
      if (diffMins < 60) return `${diffMins} mins ago`;

      const diffHours = Math.floor(diffMins / 60);
      if (diffHours < 24) return `${diffHours} hrs ago`;

      const diffDays = Math.floor(diffHours / 24);
      return `${diffDays} days ago`;
    } catch {
      return createdAt;
    }
  }

  formatChartToday(rawRows) {
    // 3 khung giờ: Sáng (Morning: 00:00 - 11:00), Trưa/Chiều (Afternoon: 11:00 - 17:00), Tối (Evening: 17:00 - 24:00)
    const buckets = [
      { label: 'Morning', startHour: 0, endHour: 11 },
      { label: 'Afternoon', startHour: 11, endHour: 17 },
      { label: 'Evening', startHour: 17, endHour: 24 },
    ];

    const result = buckets.map((b) => {
      let revenue = 0;
      let orders = 0;
      for (const r of rawRows) {
        const h = parseInt(r.hour_str, 10);
        if (h >= b.startHour && h < b.endHour) {
          revenue += r.revenue || 0;
          orders += r.orders || 0;
        }
      }
      return {
        label: b.label,
        revenue,
        orders,
      };
    });

    return result;
  }

  formatChart7Days(rawRows) {
    const daysMap = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const now = new Date();
    const result = [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayName = daysMap[d.getDay()];

      const match = rawRows.find((r) => r.order_date === dateStr);
      result.push({
        label: dayName,
        date: dateStr,
        revenue: match ? match.revenue : 0,
        orders: match ? match.orders : 0,
      });
    }

    return result;
  }

  formatChart30Days(rawRows) {
    // Gom thành 4 tuần (Week 1, Week 2, Week 3, Week 4)
    const weeks = [
      { label: 'Week 1', daysAgoMin: 22, daysAgoMax: 30, revenue: 0, orders: 0 },
      { label: 'Week 2', daysAgoMin: 15, daysAgoMax: 21, revenue: 0, orders: 0 },
      { label: 'Week 3', daysAgoMin: 8, daysAgoMax: 14, revenue: 0, orders: 0 },
      { label: 'Week 4', daysAgoMin: 0, daysAgoMax: 7, revenue: 0, orders: 0 },
    ];

    const now = new Date();

    for (const r of rawRows) {
      const rowDate = new Date(r.order_date);
      const diffDays = Math.floor((now - rowDate) / (1000 * 60 * 60 * 24));

      for (const w of weeks) {
        if (diffDays >= w.daysAgoMin && diffDays <= w.daysAgoMax) {
          w.revenue += r.revenue || 0;
          w.orders += r.orders || 0;
          break;
        }
      }
    }

    return weeks.map(({ label, revenue, orders }) => ({ label, revenue, orders }));
  }

  async getDashboardData(timeframe = 'today') {
    const validTimeframes = ['today', '7d', '30d'];
    const tf = validTimeframes.includes(timeframe) ? timeframe : 'today';

    const currentStats = adminRepository.getStats(tf);
    const prevStats = adminRepository.getPreviousStats(tf);

    const revenueDelta = this.calculateDelta(currentStats.total_revenue, prevStats.total_revenue);
    const ordersDelta = this.calculateDelta(currentStats.total_orders, prevStats.total_orders);
    const aovDelta = this.calculateDelta(currentStats.aov, prevStats.aov);

    // Chart Series
    let chartSeries = [];
    if (tf === 'today') {
      const rows = adminRepository.getHourlyChartToday();
      chartSeries = this.formatChartToday(rows);
    } else if (tf === '7d') {
      const rows = adminRepository.getDailyChart7Days();
      chartSeries = this.formatChart7Days(rows);
    } else {
      const rows = adminRepository.getWeeklyChart30Days();
      chartSeries = this.formatChart30Days(rows);
    }

    // Status breakdown
    const statusRows = adminRepository.getStatusBreakdown(tf);
    const totalOrderCount = currentStats.total_orders || 1;

    const orderStatusBreakdown = ORDER_STATUSES.map((status) => {
      const match = statusRows.find((r) => r.order_status === status);
      const count = match ? match.count : 0;
      const percentage = Math.round((count / totalOrderCount) * 100);
      return {
        status,
        count,
        percentage,
      };
    });

    // Recent orders
    const recentOrders = adminRepository.getRecentOrders(10).map((o) => ({
      ...o,
      createdAtFormatted: this.formatTimeRelative(o.created_at),
    }));

    // Top selling dishes
    const topDishes = adminRepository.getTopSellingDishes(5);

    return {
      timeframe: tf,
      kpis: {
        totalRevenue: currentStats.total_revenue,
        revenueDelta: `${revenueDelta} vs prev period`,
        totalOrders: currentStats.total_orders,
        ordersDelta: `${ordersDelta} vs prev period`,
        averageOrderValue: Math.round(currentStats.aov),
        aovDelta: `${aovDelta} vs prev period`,
        completedOrders: currentStats.completed_orders,
        activeOrders: currentStats.active_orders,
        cancelledOrders: currentStats.cancelled_orders,
        avgPrepDeliveryTime: '21 mins',
        onTimeRate: '97.4%',
      },
      chartSeries,
      orderStatusBreakdown,
      recentOrders,
      topDishes,
    };
  }
}

module.exports = new AdminService();
