import Transaction from '../models/Transaction.js';
import zarinpalService from '../services/zarinpalService.js';
import zibalService from '../services/zibalService.js';
import smsService from '../services/smsService.js';

// @desc    Initiate payment
// @route   POST /api/payment/initiate
// @access  Private
export const initiatePayment = async (req, res) => {
  try {
    const { amount, gateway, type, adId, description } = req.body;

    if (!amount || amount < 1000) {
      return res.status(400).json({
        success: false,
        message: 'Minimum payment amount is 1,000 Tomans'
      });
    }

    if (!gateway || !['zarinpal', 'zibal'].includes(gateway)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid payment gateway'
      });
    }

    // Create transaction record
    const transaction = await Transaction.create({
      user: req.user._id,
      ad: adId,
      amount,
      gateway,
      type,
      description
    });

    let paymentResult;

    // Request payment from selected gateway
    if (gateway === 'zarinpal') {
      paymentResult = await zarinpalService.requestPayment(amount, description || 'Payment', {
        transactionId: transaction._id.toString()
      });
    } else if (gateway === 'zibal') {
      paymentResult = await zibalService.requestPayment(
        amount,
        description || 'Payment',
        transaction._id.toString()
      );
    }

    if (!paymentResult.success) {
      transaction.status = 'failed';
      await transaction.save();

      return res.status(400).json({
        success: false,
        message: paymentResult.message,
        error: paymentResult.error
      });
    }

    // Update transaction with authority/trackId
    if (gateway === 'zarinpal') {
      transaction.authority = paymentResult.authority;
    } else if (gateway === 'zibal') {
      transaction.metadata = new Map([['trackId', paymentResult.trackId.toString()]]);
    }
    await transaction.save();

    res.status(200).json({
      success: true,
      message: 'Payment initiated successfully',
      data: {
        transactionId: transaction._id,
        paymentUrl: paymentResult.paymentUrl,
        authority: paymentResult.authority || paymentResult.trackId
      }
    });
  } catch (error) {
    console.error('Initiate payment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while initiating payment'
    });
  }
};

// @desc    Verify payment
// @route   POST /api/payment/verify
// @access  Public
export const verifyPayment = async (req, res) => {
  try {
    const { authority, gateway, transactionId } = req.body;

    if (!authority || !gateway) {
      return res.status(400).json({
        success: false,
        message: 'Authority and gateway are required'
      });
    }

    // Find transaction
    const transaction = await Transaction.findById(transactionId || req.query.transactionId)
      .populate('user')
      .populate('ad');

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    if (transaction.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Transaction already processed'
      });
    }

    let verificationResult;

    // Verify with gateway
    if (gateway === 'zarinpal') {
      verificationResult = await zarinpalService.verifyPayment(transaction.amount, authority);
    } else if (gateway === 'zibal') {
      verificationResult = await zibalService.verifyPayment(parseInt(authority));
    }

    if (!verificationResult.success) {
      transaction.status = 'failed';
      await transaction.save();

      return res.status(400).json({
        success: false,
        message: verificationResult.message,
        error: verificationResult.error
      });
    }

    // Update transaction as successful
    transaction.status = 'success';
    transaction.referenceId = verificationResult.refId;
    transaction.paidAt = new Date();
    transaction.metadata = transaction.metadata || new Map();
    
    if (verificationResult.cardHash) {
      transaction.metadata.set('cardHash', verificationResult.cardHash);
    }
    if (verificationResult.cardPan) {
      transaction.metadata.set('cardPan', verificationResult.cardPan);
    }
    
    await transaction.save();

    // Update ad status if it's a promotion payment
    if (transaction.type === 'ad_promotion' && transaction.ad) {
      const Ad = (await import('../models/Ad.js')).default;
      await Ad.findByIdAndUpdate(transaction.ad, {
        status: 'active',
        featuredUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days featured
      });
    }

    // Send confirmation SMS
    await smsService.sendPaymentConfirmation(transaction.user.phoneNumber, transaction.amount);

    res.status(200).json({
      success: true,
      message: 'Payment verified successfully',
      data: {
        transactionId: transaction._id,
        refId: verificationResult.refId,
        amount: transaction.amount
      }
    });
  } catch (error) {
    console.error('Verify payment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while verifying payment'
    });
  }
};

// @desc    Get user transactions
// @route   GET /api/payment/transactions
// @access  Private
export const getTransactions = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const skip = (page - 1) * limit;

    const transactions = await Transaction.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip)
      .populate('ad', 'title primaryImage');

    const total = await Transaction.countDocuments({ user: req.user._id });

    res.status(200).json({
      success: true,
      count: transactions.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: transactions
    });
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get transaction by ID
// @route   GET /api/payment/transactions/:id
// @access  Private
export const getTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id)
      .populate('user', 'phoneNumber name')
      .populate('ad', 'title primaryImage');

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    // Check ownership
    if (transaction.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this transaction'
      });
    }

    res.status(200).json({
      success: true,
      data: transaction
    });
  } catch (error) {
    console.error('Get transaction error:', error);
    
    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};
