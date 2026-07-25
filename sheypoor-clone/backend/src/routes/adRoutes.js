import express from 'express';
import {
  getAds,
  getAd,
  createAd,
  updateAd,
  deleteAd,
  markAsSold,
  getMyAds
} from '../controllers/adController.js';
import { protect, adCreationLimiter } from '../middlewares/auth.js';
import { uploadMultiple, handleMulterError } from '../middlewares/upload.js';

const router = express.Router();

// Public routes
router.get('/', getAds);
router.get('/:id', getAd);

// Protected routes
router.post(
  '/',
  protect,
  adCreationLimiter,
  uploadMultiple,
  handleMulterError,
  createAd
);
router.put('/:id', protect, uploadMultiple, handleMulterError, updateAd);
router.delete('/:id', protect, deleteAd);
router.patch('/:id/sold', protect, markAsSold);
router.get('/my/ads', protect, getMyAds);

export default router;
