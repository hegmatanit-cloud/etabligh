import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../../lib/authStore';

export default function Login() {
  const [step, setStep] = useState(1); // 1: phone, 2: OTP
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [countdown, setCountdown] = useState(0);
  
  const { sendOTP, verifyOTP, loading, error, clearError } = useAuthStore();
  const navigate = useNavigate();

  const handleSendOTP = async (e) => {
    e.preventDefault();
    clearError();
    
    try {
      await sendOTP(phoneNumber);
      setStep(2);
      setCountdown(120); // 2 minutes
      
      // Start countdown
      const interval = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    clearError();
    
    try {
      await verifyOTP(phoneNumber, otp);
      navigate('/');
    } catch (err) {
      console.error(err);
    }
  };

  const formatPhone = (value) => {
    const digits = value.replace(/\D/g, '');
    let formatted = digits.startsWith('09') ? digits : `0${digits}`;
    formatted = formatted.slice(0, 11);
    return formatted;
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-sheypoor-gray px-4">
      <div className="w-full max-w-md">
        <div className="card p-8">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-sheypoor-blue mb-2">
              ورود یا ثبت‌نام
            </h1>
            <p className="text-gray-600">
              {step === 1 
                ? 'شماره موبایل خود را وارد کنید' 
                : 'کد تایید ارسال شده را وارد کنید'}
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
              {error}
            </div>
          )}

          {step === 1 ? (
            <form onSubmit={handleSendOTP}>
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  شماره موبایل
                </label>
                <input
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(formatPhone(e.target.value))}
                  placeholder="09123456789"
                  className="input-field text-left ltr"
                  dir="ltr"
                  required
                  pattern="09[0-9]{9}"
                />
              </div>

              <button
                type="submit"
                disabled={loading || phoneNumber.length !== 11}
                className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'در حال ارسال...' : 'ارسال کد تایید'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOTP}>
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  کد تایید
                </label>
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder="۵ رقم کد را وارد کنید"
                  className="input-field text-center text-2xl tracking-widest"
                  maxLength={5}
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading || otp.length !== 5}
                className="btn-primary w-full mb-4 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'در حال بررسی...' : 'ورود'}
              </button>

              <div className="text-center">
                {countdown > 0 ? (
                  <p className="text-sm text-gray-600">
                    ارسال مجدد کد تا {Math.floor(countdown / 60)}:
                    {(countdown % 60).toString().padStart(2, '0')}
                  </p>
                ) : (
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="text-sm text-sheypoor-blue hover:underline"
                  >
                    ویرایش شماره موبایل
                  </button>
                )}
              </div>
            </form>
          )}

          <div className="mt-6 pt-6 border-t border-gray-200">
            <p className="text-xs text-gray-500 text-center">
              با ورود یا ثبت‌نام،{' '}
              <a href="/terms" className="text-sheypoor-blue hover:underline">
                شرایط استفاده
              </a>{' '}
              و{' '}
              <a href="/privacy" className="text-sheypoor-blue hover:underline">
                قوانین حریم خصوصی
              </a>{' '}
              را می‌پذیرم.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
