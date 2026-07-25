import rateLimit from 'express-rate-limit';

// General API rate limiter
export const apiLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Strict rate limiter for authentication endpoints
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 requests per windowMs
  message: {
    success: false,
    message: 'Too many authentication attempts, please try again later.'
  },
  skipSuccessfulRequests: true
});

// Rate limiter for SMS sending
export const smsLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 3, // 3 SMS per minute
  message: {
    success: false,
    message: 'Too many SMS requests, please try again later.'
  }
});

// Rate limiter for payment requests
export const paymentLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 10, // 10 payment requests per 5 minutes
  message: {
    success: false,
    message: 'Too many payment requests, please try again later.'
  }
});

// Rate limiter for ad creation
export const adCreationLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 20, // 20 ads per hour
  message: {
    success: false,
    message: 'Too many ads created, please try again later.'
  }
});

// Rate limiter for search queries
export const searchLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 30, // 30 searches per minute
  message: {
    success: false,
    message: 'Too many search requests, please try again later.'
  }
});

// Custom rate limiter by phone number (for logged-in users)
export const phoneLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  keyGenerator: (req) => {
    return req.user?.phoneNumber || req.ip;
  },
  message: {
    success: false,
    message: 'Too many requests, please try again later.'
  }
});
