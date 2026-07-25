# سایت نیازمندی‌ها و آگهی (مشابه شیپور)

یک پلتفرم کامل برای ثبت و مدیریت آگهی‌های نیازمندی با پشتیبانی از درگاه‌های پرداخت ایرانی و سامانه پیامکی.

## ویژگی‌ها

### Backend (Node.js/Express)
- ✅ احراز هویت با شماره موبایل و OTP
- ✅ مدیریت آگهی‌ها (ایجاد، ویرایش، حذف، جستجو)
- ✅ دسته‌بندی‌های چندسطحی
- ✅ آپلود تصاویر با بهینه‌سازی
- ✅ درگاه پرداخت زرین‌پال
- ✅ درگاه پرداخت زیبال
- ✅ سامانه پیامکی IPPanel
- ✅ محدودیت نرخ درخواست (Rate Limiting)
- ✅ کشینگ با Redis
- ✅ امنیت با Helmet و CORS
- ✅ لاگ‌گیری با Winston

### Frontend (React/Vite)
- ✅ UI مدرن با TailwindCSS
- ✅ طراحی واکنش‌گرا (Responsive)
- ✅ راست‌چین (RTL)
- ✅ فونت وزیرمتن
- ✅ مدیریت state با Zustand
- ✅ فرم‌ها با React Hook Form
- ✅ نوتیفیکیشن با React Toastify

## نصب و راه‌اندازی

### پیش‌نیازها
- Node.js >= 18
- MongoDB >= 6
- Redis (اختیاری)

### Backend

```bash
cd backend

# نصب وابستگی‌ها
npm install

# کپی فایل محیطی
cp .env.example .env

# ویرایش فایل .env و تنظیم مقادیر
# - MONGODB_URI
# - ZARINPAL_MERCHANT_ID یا ZIBAL_API_KEY
# - IPPANEL_API_KEY

# اجرای سرور در حالت توسعه
npm run dev
```

### Frontend

```bash
cd frontend

# نصب وابستگی‌ها
npm install

# اجرای برنامه در حالت توسعه
npm run dev
```

## ساختار پروژه

```
sheypoor-clone/
├── backend/
│   ├── src/
│   │   ├── config/         # تنظیمات دیتابیس و ...
│   │   ├── controllers/    # منطق کسب‌وکار
│   │   ├── middlewares/    # middlewareها (auth, upload, rate-limit)
│   │   ├── models/         # مدل‌های Mongoose
│   │   ├── routes/         # مسیرهای API
│   │   ├── services/       # سرویس‌های خارجی (payment, sms)
│   │   └── index.js        # نقطه ورود
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── app/            # صفحات اصلی
    │   ├── components/     # کامپوننت‌ها
    │   ├── lib/            # توابع کمکی و API
    │   └── styles/         # استایل‌ها
    └── package.json
```

## API Endpoints

### Authentication
- `POST /api/auth/send-otp` - ارسال کد تایید
- `POST /api/auth/verify-otp` - بررسی کد و ورود
- `GET /api/auth/me` - دریافت اطلاعات کاربر
- `POST /api/auth/logout` - خروج

### Ads
- `GET /api/ads` - لیست آگهی‌ها (با فیلتر و صفحه‌بندی)
- `GET /api/ads/:id` - جزئیات آگهی
- `POST /api/ads` - ایجاد آگهی جدید
- `PUT /api/ads/:id` - ویرایش آگهی
- `DELETE /api/ads/:id` - حذف آگهی
- `PATCH /api/ads/:id/sold` - علامت‌گذاری به عنوان فروخته شده
- `GET /api/ads/my/ads` - آگهی‌های من

### Payment
- `POST /api/payment/initiate` - شروع پرداخت
- `POST /api/payment/verify` - تایید پرداخت
- `GET /api/payment/transactions` - تاریخچه تراکنش‌ها

## فناوری‌ها

### Backend
- Express.js
- MongoDB + Mongoose
- JWT برای احراز هویت
- Multer برای آپلود فایل
- Axios برای درخواست‌های HTTP

### Frontend
- React 18
- Vite
- TailwindCSS
- Zustand برای state management
- React Router v6
- Axios

## لایسنس

MIT
