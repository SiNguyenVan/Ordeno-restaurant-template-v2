const axios = require('axios');

// Biến ngoài class để cache OAuth token và thời gian hết hạn của PayU
const payuTokenCache = {
  accessToken: null,
  expiresAt: 0,
};
let pendingTokenPromise = null;
const TOKEN_REFRESH_BUFFER_MS = 30 * 1000;

function clearTokenCache() {
  payuTokenCache.accessToken = null;
  payuTokenCache.expiresAt = 0;
}

class PayUService {
  constructor() {
    this.baseUrl = process.env.PAYU_BASE_URL;
    this.clientId = process.env.PAYU_CLIENT_ID;
    this.clientSecret = process.env.PAYU_CLIENT_SECRET_KEY;
  }

  /**
   * Lấy OAuth Access Token từ PayU API (ưu tiên dùng token đã cache nếu còn hạn)
   * @returns {Promise<string>} access_token
   */
  async getAccessToken() {
    const now = Date.now();
    if (
      payuTokenCache.accessToken &&
      now < payuTokenCache.expiresAt - TOKEN_REFRESH_BUFFER_MS
    ) {
      return payuTokenCache.accessToken;
    }

    if (pendingTokenPromise) {
      return pendingTokenPromise;
    }

    pendingTokenPromise = (async () => {
      try {
        const baseUrl = this.baseUrl || process.env.PAYU_BASE_URL;
        const clientId = this.clientId || process.env.PAYU_CLIENT_ID;
        const clientSecret = this.clientSecret || process.env.PAYU_CLIENT_SECRET_KEY;

        const params = new URLSearchParams({
          grant_type: 'client_credentials',
          client_id: clientId,
          client_secret: clientSecret,
        });

        const response = await axios.post(
          `${baseUrl}/pl/standard/user/oauth/authorize`,
          params.toString(),
          {
            headers: {
              'Content-Type': 'application/x-www-form-urlencoded',
            },
          }
        );

        const { access_token, expires_in } = response.data;
        const expiresInMs = (Number(expires_in) || 0) * 1000;

        payuTokenCache.accessToken = access_token;
        payuTokenCache.expiresAt = Date.now() + expiresInMs;

        return payuTokenCache.accessToken;
      } catch (error) {
        clearTokenCache();
        const errorMsg = error.response?.data?.error_description || error.message;
        throw new Error(`Nie udało się uzyskać tokenu dostępu PayU: ${errorMsg}`);
      } finally {
        pendingTokenPromise = null;
      }
    })();

    return pendingTokenPromise;
  }

  /**
   * Tạo đơn thanh toán (Order) trên PayU
   * @param {Object} orderData notifyUrl, customerIp, merchantPosId, totalAmount, currencyCode, products, payMethods...
   * @returns {Promise<Object>} { orderId, redirectUri, status, ... }
   */
  async createOrder(orderData) {
    const token = await this.getAccessToken();
    const baseUrl = this.baseUrl;

    try {
      const response = await axios.post(
        `${baseUrl}/api/v2_1/orders`,
        orderData,
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          // PayU trả về 302 kèm JSON; không để axios tự redirect
          maxRedirects: 0,
          validateStatus: (status) => status >= 200 && status < 400,
        }
      );

      return response.data;
    } catch (error) {
      if (error.response?.status === 401) {
        clearTokenCache();
      }
      const errorMsg =
        error.response?.data?.status?.statusDesc || error.message;
      throw new Error(`Nie udało się utworzyć zamówienia PayU: ${errorMsg}`);
    }
  }

  /**
   * Lấy thông tin đơn hàng từ PayU theo orderId
   * @param {string} orderId
   * @returns {Promise<Object>}
   */
  async getOrder(orderId) {
    const token = await this.getAccessToken();
    const baseUrl = this.baseUrl || process.env.PAYU_BASE_URL;

    try {
      const response = await axios.get(
        `${baseUrl}/api/v2_1/orders/${orderId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      return response.data;
    } catch (error) {
      if (error.response?.status === 401) {
        clearTokenCache();
      }
      const errorMsg =
        error.response?.data?.status?.statusDesc || error.message;
      throw new Error(`Nie udało się pobrać zamówienia PayU: ${errorMsg}`);
    }
  }
}

module.exports = new PayUService();