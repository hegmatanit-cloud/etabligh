import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required']
  },
  ad: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Ad'
  },
  amount: {
    type: Number,
    required: [true, 'Amount is required'],
    min: [0, 'Amount cannot be negative']
  },
  currency: {
    type: String,
    default: 'IRR',
    enum: ['IRR']
  },
  gateway: {
    type: String,
    enum: ['zarinpal', 'zibal'],
    required: [true, 'Gateway is required']
  },
  type: {
    type: String,
    enum: ['ad_promotion', 'ad_renewal', 'wallet_charge', 'subscription'],
    required: [true, 'Transaction type is required']
  },
  status: {
    type: String,
    enum: ['pending', 'success', 'failed', 'refunded'],
    default: 'pending'
  },
  authority: {
    type: String,
    trim: true
  },
  referenceId: {
    type: String,
    trim: true
  },
  description: String,
  metadata: {
    type: Map,
    of: String
  },
  paidAt: Date,
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes for optimized queries
transactionSchema.index({ user: 1, createdAt: -1 });
transactionSchema.index({ status: 1, createdAt: -1 });
transactionSchema.index({ authority: 1 });
transactionSchema.index({ referenceId: 1 });

const Transaction = mongoose.model('Transaction', transactionSchema);

export default Transaction;
