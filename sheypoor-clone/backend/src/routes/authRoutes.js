import express from 'express';
import { sendOTP, verifyOTP, getMe, updateProfile, logout } from '../controllers/authController.js';
import { protect, authLimiter, smsLimiter } from '../middlewares/auth.js';

const router = express.Router();

// Public routes
router.post('/send-otp', smsLimiter, sendOTP);
router.post('/verify-otp', authLimiter, verifyOTP);

// Protected routes
router.get('/me', protect, getMe);
router.put('/update-profile', protect, updateProfile);
router.post('/logout', protect, logout);

export default router;
