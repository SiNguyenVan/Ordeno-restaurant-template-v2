const axios = require('axios');
const settingRepository = require('../repositories/setting.repository');
const { STUART_STATUS } = require('../constants/enums');

// Cache OAuth token của Stuart trong biến module
const stuartTokenCache = {
  accessToken: null,
  expiresAt: 0,
};
let pendingTokenPromise = null;
const TOKEN_REFRESH_BUFFER_MS = 60 * 1000;

function clearTokenCache() {
  stuartTokenCache.accessToken = null;
  stuartTokenCache.expiresAt = 0;
}

function parseCoords(raw) {
  if (!raw) return null;
  try {
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
    const lat = Number(parsed?.lat);
    const long = Number(parsed?.long ?? parsed?.lng);
    if (Number.isFinite(lat) && Number.isFinite(long)) {
      return { lat, long };
    }
  } catch {
    return null;
  }
  return null;
}

class StuartService {
  constructor() {
    this.baseUrl = (process.env.STUART_API_URL || 'https://api.sandbox.stuart.com').replace(/\/+$/, '');
    this.clientId = process.env.STUART_CLIENT_ID;
    this.clientSecret = process.env.STUART_CLIENT_SECRET;
  }

  /**
   * Lấy OAuth Access Token từ Stuart API (cache trong biến module)
   */
  async getAccessToken() {
    const now = Date.now();
    if (
      stuartTokenCache.accessToken &&
      now < stuartTokenCache.expiresAt - TOKEN_REFRESH_BUFFER_MS
    ) {
      return stuartTokenCache.accessToken;
    }

    if (pendingTokenPromise) {
      return pendingTokenPromise;
    }

    pendingTokenPromise = (async () => {
      try {
        const baseUrl = (this.baseUrl || process.env.STUART_API_URL || 'https://api.sandbox.stuart.com').replace(/\/+$/, '');
        const clientId = this.clientId || process.env.STUART_CLIENT_ID;
        const clientSecret = this.clientSecret || process.env.STUART_CLIENT_SECRET;

        if (!clientId || !clientSecret) {
          throw new Error('Missing STUART_CLIENT_ID or STUART_CLIENT_SECRET in environment');
        }

        const params = new URLSearchParams({
          grant_type: 'client_credentials',
          client_id: clientId,
          client_secret: clientSecret,
          scope: 'api',
        });

        const response = await axios.post(
          `${baseUrl}/oauth/token`,
          params.toString(),
          {
            headers: {
              'Content-Type': 'application/x-www-form-urlencoded',
            },
            timeout: 15000,
          }
        );

        const { access_token, expires_in } = response.data || {};
        if (!access_token) {
          throw new Error('Stuart OAuth response missing access_token');
        }

        const ttlMs = (Number(expires_in) || 3600) * 1000;
        stuartTokenCache.accessToken = access_token;
        stuartTokenCache.expiresAt = Date.now() + ttlMs;
        return access_token;
      } catch (error) {
        clearTokenCache();
        const detail = error.response?.data?.message || error.response?.data?.error_description || error.message;
        const err = new Error(`Stuart auth failed: ${detail}`);
        err.statusCode = error.response?.status || 502;
        throw err;
      } finally {
        pendingTokenPromise = null;
      }
    })();

    return pendingTokenPromise;
  }

  /**
   * Thực thi request tới Stuart API kèm Bearer token (tự refresh nếu 401)
   */
  async request(config, retryOnAuth = true) {
    const token = await this.getAccessToken();
    try {
      const response = await axios({
        baseURL: this.baseUrl,
        timeout: 15000,
        ...config,
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          ...(config.headers || {}),
        },
      });
      return response.data;
    } catch (error) {
      if (retryOnAuth && error.response?.status === 401) {
        clearTokenCache();
        return this.request(config, false);
      }
      const stuartMsg =
        error.response?.data?.message ||
        error.response?.data?.error ||
        (error.response?.data?.data ? JSON.stringify(error.response.data.data) : null) ||
        error.message;
      const err = new Error(`Stuart API error: ${stuartMsg}`);
      err.statusCode = error.response?.status || 502;
      err.stuartData = error.response?.data || null;
      throw err;
    }
  }

  /**
   * Đọc thông tin điểm lấy hàng cố định của nhà hàng từ bảng settings
   */
  getPickupConfig() {
    const settings = settingRepository.getAllAsObject();
    if (!settings.address) {
      const err = new Error('Restaurant address is not configured in settings');
      err.statusCode = 400;
      throw err;
    }

    const coords = parseCoords(settings.restaurant_address);
    return {
      address: settings.address,
      ...(coords ? { coordinates: { lat: coords.lat, lng: coords.long } } : {}),
      contact: {
        company_name: settings.restaurant_name,
        phone: settings.hotline ? String(settings.hotline).replace(/\s+/g, '') : settings.hotline,
      },
    };
  }

  /**
   * Validate địa chỉ giao hàng với Stuart
   */
  async validateAddress({ address, type = 'delivering', phone }) {
    if (!address || !String(address).trim()) {
      const err = new Error('Delivery address is required');
      err.statusCode = 400;
      throw err;
    }

    const pickup = this.getPickupConfig();
    const contactPhone = phone && String(phone).trim() ? String(phone).trim() : pickup.contact.phone;

    const params = {
      address: String(address).trim(),
      type,
      ...(contactPhone ? { phone: contactPhone } : {}),
    };

    const data = await this.request({
      method: 'GET',
      url: '/v2/addresses/validate',
      params,
    });

    return {
      valid: Boolean(data?.success),
      data,
    };
  }

  /**
   * Gọi Stuart pricing để lấy phí giao hàng từ nhà hàng -> địa chỉ khách
   */
  async getPricing({
    dropoffAddress,
    dropoffLat,
    dropoffLong,
    phone,
    transportType = 'bike',
  }) {
    if (!dropoffAddress || !String(dropoffAddress).trim()) {
      const err = new Error('Dropoff address is required for pricing');
      err.statusCode = 400;
      throw err;
    }

    const pickup = this.getPickupConfig();
    const payload = {
      job: {
        transport_type: transportType,
        pickups: [{ address: pickup.address }],
        dropoffs: [
          {
            address: String(dropoffAddress).trim(),
            ...(phone && String(phone).trim() ? { contact: { phone: String(phone).trim() } } : {}),
          },
        ],
      },
    };

    const data = await this.request({
      method: 'POST',
      url: '/v2/jobs/pricing',
      data: payload,
    });

    const amount = Number(data?.amount_with_tax ?? data?.amount);
    if (!Number.isFinite(amount)) {
      const err = new Error('Invalid pricing amount returned from Stuart');
      err.statusCode = 502;
      throw err;
    }
    return {
      amount,
      amount_excl_tax: Number(data?.amount),
      currency: data?.currency,
      shipping_fee: Number(amount.toFixed(2)),
      raw: data,
    };
  }

  
  async createJob(order, items = []) {
    const pickup = this.getPickupConfig();

    const packageDescription =
      Array.isArray(items) && items.length > 0
        ? items.map((it) => `${it.quantity}x ${it.product_name}`).join(', ').slice(0, 250)
        : `Order ${order.order_code}`;

    const dropoff = {
      address: order.delivery_address,
      package_type: 'small',
      package_description: packageDescription,
      client_reference: order.order_code,
      contact: {
        firstname: order.customer_name,
        phone: order.customer_phone,
      },
    };

    if (order.note) {
      dropoff.comment = String(order.note).slice(0, 250);
    }

    const payload = {
      job: {
        assignment_code: order.order_code,
        transport_type: 'bike',
        pickups: [
          {
            address: pickup.address,
            contact: pickup.contact,
          },
        ],
        dropoffs: [dropoff],
      },
    };

    const data = await this.request({
      method: 'POST',
      url: '/v2/jobs',
      data: payload,
    });

    const firstDelivery = Array.isArray(data?.deliveries) ? data.deliveries[0] : null;
    return {
      stuart_job_id: data?.id ? String(data.id) : null,
      stuart_delivery_id: firstDelivery?.id ? String(firstDelivery.id) : null,
      stuart_status: data?.status || firstDelivery?.status || STUART_STATUS.NEW,
      stuart_tracking_url: firstDelivery?.tracking_url || null,
      raw: data,
    };
  }
}

module.exports = new StuartService();
