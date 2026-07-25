import express from 'express';
import {
  initiatePayment,
  verifyPayment,
  getTransactions,
  getTransaction
} from '../controllers/paymentController.js';
import { protect, paymentLimiter } from '../middlewares/auth.js';

const router = express.Router();

// Protected routes
router.post('/initiate', protect, paymentLimiter, initiatePayment);
router.post('/verify', verifyPayment);
router.get('/transactions', protect, getTransactions);
router.get('/transactions/:id', protect, getTransaction);

export default router;
