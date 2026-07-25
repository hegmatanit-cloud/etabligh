import mongoose from 'mongoose';

const adSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: [true, 'Category is required']
  },
  subcategory: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category'
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative']
  },
  priceType: {
    type: String,
    enum: ['fixed', 'negotiable', 'free'],
    default: 'fixed'
  },
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Seller is required']
  },
  location: {
    province: {
      type: String,
      required: [true, 'Province is required']
    },
    city: {
      type: String,
      required: [true, 'City is required']
    },
    neighborhood: String,
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  images: [{
    url: String,
    publicId: String,
    isPrimary: {
      type: Boolean,
      default: false
    }
  }],
  primaryImage: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['pending', 'active', 'expired', 'sold', 'deleted', 'under_review'],
    default: 'pending'
  },
  isUrgent: {
    type: Boolean,
    default: false
  },
  hasDelivery: {
    type: Boolean,
    default: false
  },
  views: {
    type: Number,
    default: 0
  },
  favoritesCount: {
    type: Number,
    default: 0
  },
  phoneViews: {
    type: Number,
    default: 0
  },
  featuredUntil: Date,
  expiresAt: Date,
  renewalCount: {
    type: Number,
    default: 0
  },
  lastRenewedAt: Date
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for optimized queries
adSchema.index({ category: 1, status: 1 });
adSchema.index({ 'location.province': 1, 'location.city': 1, status: 1 });
adSchema.index({ price: 1, status: 1 });
adSchema.index({ createdAt: -1, status: 1 });
adSchema.index({ title: 'text', description: 'text' });
adSchema.index({ seller: 1, status: 1 });

// Set expiration date (default 30 days)
adSchema.pre('save', function(next) {
  if (!this.expiresAt) {
    this.expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  }
  next();
});

// Virtual for checking if ad is expired
adSchema.virtual('isExpired').get(function() {
  return this.expiresAt && new Date() > this.expiresAt;
});

// Middleware to update status if expired
adSchema.methods.checkExpiration = function() {
  if (this.isExpired && this.status === 'active') {
    this.status = 'expired';
    return this.save();
  }
  return Promise.resolve(this);
};

const Ad = mongoose.model('Ad', adSchema);

export default Ad;
