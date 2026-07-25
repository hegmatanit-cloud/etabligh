import axios from 'axios';

class IPPanelService {
  constructor() {
    this.apiKey = process.env.IPPANEL_API_KEY;
    this.fromNumber = process.env.IPPANEL_FROM_NUMBER;
    this.baseUrl = 'https://api.ippanel.com/api/v1';
  }

  /**
   * Send SMS using IPPanel
   * @param {string} to - Recipient phone number
   * @param {string} message - SMS content
   * @returns {Promise<Object>}
   */
  async sendSMS(to, message) {
    try {
      const response = await axios.post(
        `${this.baseUrl}/sms/send`,
        {
          originator: this.fromNumber,
          recipients: [to],
          message: message
        },
        {
          headers: {
            'apikey': this.apiKey,
            'Content-Type': 'application/json'
          }
        }
      );

      return {
        success: true,
        messageId: response.data?.message_id,
        data: response.data
      };
    } catch (error) {
      console.error('IPPanel SMS Error:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.message || error.message
      };
    }
  }

  /**
   * Send verification code
   * @param {string} phoneNumber - User's phone number
   * @param {string} code - Verification code
   * @returns {Promise<Object>}
   */
  async sendVerificationCode(phoneNumber, code) {
    const message = `کد تایید شما: ${code}\nاین کد را به کسی ندهید.`;
    return await this.sendSMS(phoneNumber, message);
  }

  /**
   * Send OTP for login
   * @param {string} phoneNumber - User's phone number
   * @param {string} otp - OTP code
   * @returns {Promise<Object>}
   */
  async sendOTP(phoneNumber, otp) {
    const message = `کد ورود شما: ${otp}\nاعتبار: ۵ دقیقه`;
    return await this.sendSMS(phoneNumber, message);
  }

  /**
   * Send ad confirmation SMS
   * @param {string} phoneNumber - User's phone number
   * @param {string} adTitle - Ad title
   * @returns {Promise<Object>}
   */
  async sendAdConfirmation(phoneNumber, adTitle) {
    const message = `آگهی شما با عنوان "${adTitle}" با موفقیت ثبت شد.\nکد رهگیری: ${Date.now()}`;
    return await this.sendSMS(phoneNumber, message);
  }

  /**
   * Send payment confirmation SMS
   * @param {string} phoneNumber - User's phone number
   * @param {number} amount - Payment amount
   * @returns {Promise<Object>}
   */
  async sendPaymentConfirmation(phoneNumber, amount) {
    const formattedAmount = new Intl.NumberFormat('fa-IR').format(amount);
    const message = `پرداخت شما به مبلغ ${formattedAmount} ریال با موفقیت انجام شد.`;
    return await this.sendSMS(phoneNumber, message);
  }

  /**
   * Get account balance
   * @returns {Promise<Object>}
   */
  async getBalance() {
    try {
      const response = await axios.get(
        `${this.baseUrl}/account/balance`,
        {
          headers: {
            'apikey': this.apiKey
          }
        }
      );

      return {
        success: true,
        balance: response.data?.balance,
        data: response.data
      };
    } catch (error) {
      console.error('IPPanel Balance Error:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.message || error.message
      };
    }
  }
}

export default new IPPanelService();
