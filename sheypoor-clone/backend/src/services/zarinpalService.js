import axios from 'axios';

class ZarinPalService {
  constructor() {
    this.merchantId = process.env.ZARINPAL_MERCHANT_ID;
    this.baseUrl = 'https://api.zarinpal.com/pg/v4';
    this.callbackUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/payment/verify`;
  }

  /**
   * Request payment from ZarinPal
   * @param {number} amount - Amount in Tomans
   * @param {string} description - Payment description
   * @param {Object} metadata - Additional metadata
   * @returns {Promise<Object>}
   */
  async requestPayment(amount, description, metadata = {}) {
    try {
      const response = await axios.post(
        `${this.baseUrl}/payment/request`,
        {
          merchant_id: this.merchantId,
          amount: amount,
          currency: 'IRT',
          callback_url: this.callbackUrl,
          description: description,
          metadata: metadata
        }
      );

      if (response.data.data.code === 100) {
        return {
          success: true,
          authority: response.data.data.authority,
          paymentUrl: `https://www.zarinpal.com/pg/StartPay/${response.data.data.authority}`,
          data: response.data.data
        };
      } else {
        return {
          success: false,
          error: response.data.errors?.code || 'Unknown error',
          message: response.data.errors?.message || 'Payment request failed'
        };
      }
    } catch (error) {
      console.error('ZarinPal Request Error:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.errors?.code || 'REQUEST_ERROR',
        message: error.response?.data?.errors?.message || error.message
      };
    }
  }

  /**
   * Verify payment with ZarinPal
   * @param {number} amount - Amount in Tomans
   * @param {string} authority - Payment authority
   * @returns {Promise<Object>}
   */
  async verifyPayment(amount, authority) {
    try {
      const response = await axios.post(
        `${this.baseUrl}/payment/verify`,
        {
          merchant_id: this.merchantId,
          amount: amount,
          authority: authority
        }
      );

      if (response.data.data.code === 100) {
        return {
          success: true,
          refId: response.data.data.ref_id,
          cardHash: response.data.data.card_hash,
          cardPan: response.data.data.card_pan,
          data: response.data.data
        };
      } else {
        return {
          success: false,
          error: response.data.errors?.code || 'VERIFY_ERROR',
          message: response.data.errors?.message || 'Payment verification failed'
        };
      }
    } catch (error) {
      console.error('ZarinPal Verify Error:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.errors?.code || 'VERIFY_ERROR',
        message: error.response?.data?.errors?.message || error.message
      };
    }
  }

  /**
   * Get payment gateway URL
   * @param {string} authority - Payment authority
   * @returns {string}
   */
  getPaymentUrl(authority) {
    return `https://www.zarinpal.com/pg/StartPay/${authority}`;
  }

  /**
   * Create sandbox payment request (for testing)
   * @param {number} amount - Amount in Tomans
   * @param {string} description - Payment description
   * @returns {Promise<Object>}
   */
  async sandboxRequest(amount, description) {
    try {
      const response = await axios.post(
        'https://sandbox.zarinpal.com/pg/v4/payment/request.json',
        {
          merchant_id: this.merchantId,
          amount: amount,
          currency: 'IRT',
          callback_url: this.callbackUrl,
          description: description
        }
      );

      if (response.data.data.code === 100) {
        return {
          success: true,
          authority: response.data.data.authority,
          paymentUrl: `https://sandbox.zarinpal.com/pg/StartPay/${response.data.data.authority}`,
          data: response.data.data
        };
      } else {
        return {
          success: false,
          error: response.data.errors?.code || 'SANDBOX_ERROR',
          message: response.data.errors?.message || 'Sandbox payment request failed'
        };
      }
    } catch (error) {
      console.error('ZarinPal Sandbox Error:', error.response?.data || error.message);
      return {
        success: false,
        error: 'SANDBOX_ERROR',
        message: error.message
      };
    }
  }
}

export default new ZarinPalService();
