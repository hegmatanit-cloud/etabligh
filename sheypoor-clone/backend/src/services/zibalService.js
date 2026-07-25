import axios from 'axios';

class ZibalService {
  constructor() {
    this.apiKey = process.env.ZIBAL_API_KEY;
    this.baseUrl = 'https://gateway.zibal.ir/v1';
    this.callbackUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/payment/verify`;
  }

  /**
   * Request payment from Zibal
   * @param {number} amount - Amount in Tomans
   * @param {string} description - Payment description
   * @param {string} orderId - Order ID
   * @returns {Promise<Object>}
   */
  async requestPayment(amount, description, orderId) {
    try {
      const response = await axios.post(
        `${this.baseUrl}/request`,
        {
          merchant: this.apiKey,
          amount: amount,
          callbackUrl: this.callbackUrl,
          description: description,
          orderId: orderId,
          allowedCards: [] // Empty means all cards allowed
        },
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data.result === 100) {
        return {
          success: true,
          trackId: response.data.trackId,
          paymentUrl: `https://gateway.zibal.ir/start/${response.data.trackId}`,
          data: response.data
        };
      } else {
        return {
          success: false,
          error: response.data.result,
          message: this.getErrorMessage(response.data.result)
        };
      }
    } catch (error) {
      console.error('Zibal Request Error:', error.response?.data || error.message);
      return {
        success: false,
        error: 'REQUEST_ERROR',
        message: error.message
      };
    }
  }

  /**
   * Verify payment with Zibal
   * @param {number} trackId - Payment track ID
   * @returns {Promise<Object>}
   */
  async verifyPayment(trackId) {
    try {
      const response = await axios.get(
        `${this.baseUrl}/verify/${trackId}`,
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data.result === 100) {
        return {
          success: true,
          refId: response.data.refId,
          cardNumber: response.data.cardNumber,
          amount: response.data.amount,
          data: response.data
        };
      } else {
        return {
          success: false,
          error: response.data.result,
          message: this.getErrorMessage(response.data.result)
        };
      }
    } catch (error) {
      console.error('Zibal Verify Error:', error.response?.data || error.message);
      return {
        success: false,
        error: 'VERIFY_ERROR',
        message: error.message
      };
    }
  }

  /**
   * Get payment status
   * @param {number} trackId - Payment track ID
   * @returns {Promise<Object>}
   */
  async getPaymentStatus(trackId) {
    try {
      const response = await axios.get(
        `${this.baseUrl}/query/${trackId}`,
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      return {
        success: true,
        status: response.data.result,
        message: this.getErrorMessage(response.data.result),
        data: response.data
      };
    } catch (error) {
      console.error('Zibal Query Error:', error.response?.data || error.message);
      return {
        success: false,
        error: 'QUERY_ERROR',
        message: error.message
      };
    }
  }

  /**
   * Get error message for Zibal result codes
   * @param {number} code - Result code
   * @returns {string}
   */
  getErrorMessage(code) {
    const errors = {
      100: 'موفق',
      -1: 'خطا در پردازش درخواست',
      -2: 'مبلغ باید بیشتر از 1,000 تومان باشد',
      -3: 'خطا در اعتبار سنجی مرچنت',
      -4: 'کد مرچنت ارسال نشده است',
      -5: 'آدرس بازگشت ارسال نشده است',
      -6: 'آدرس بازگشت نامعتبر است',
      -7: 'مبلغ ارسال نشده است',
      -8: 'مبلغ وارد شده اشتباه است',
      -9: 'خطا در تولید تراکنش',
      -10: 'قبلا برای این کد رهگیری درخواست ثبت شده است',
      -11: 'شماره سفارش تکراری است',
      -12: 'حداکثر مبلغ مجاز برای پرداخت در روز از حد مجاز فراتر رفته است',
      -13: 'کد رهگیری ارسالی یافت نشد',
      -14: 'وضعیت درخواست ارسال شده قابل وریفای نیست',
      -15: 'درخواست تسویه صادر شده است',
      -16: 'پذیرنده غیرفعال است',
      -17: 'مسدود بودن پذیرنده',
      -18: 'عدم تطابق شماره موبایل با اطلاعات کارت',
      -19: 'عدم پشتیبانی از درگاه پرداخت مستقیم',
      -20: 'خطا در دریافت پارامترهای اختیاری',
      -21: 'نامعتبر بودن زمان باقی‌مانده برای درخواست',
      -22: 'نامعتبر بودن آدرس IP',
      -23: 'عدم تطابق آدرس IP با اطلاعات پذیرنده',
      -24: 'حداکثر تعداد درخواست همزمان از حد مجاز فراتر رفته است'
    };

    return errors[code] || 'خطای ناشناخته';
  }

  /**
   * Get payment gateway URL
   * @param {number} trackId - Payment track ID
   * @returns {string}
   */
  getPaymentUrl(trackId) {
    return `https://gateway.zibal.ir/start/${trackId}`;
  }
}

export default new ZibalService();
