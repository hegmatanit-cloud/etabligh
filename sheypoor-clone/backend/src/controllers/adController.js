import Ad from '../models/Ad.js';
import smsService from '../services/smsService.js';

// @desc    Get all ads with filtering, sorting, and pagination
// @route   GET /api/ads
// @access  Public
export const getAds = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const skip = (page - 1) * limit;

    // Build query
    const query = { status: 'active' };

    // Filter by category
    if (req.query.category) {
      query.category = req.query.category;
    }

    // Filter by subcategory
    if (req.query.subcategory) {
      query.subcategory = req.query.subcategory;
    }

    // Filter by location
    if (req.query.province) {
      query['location.province'] = req.query.province;
    }
    if (req.query.city) {
      query['location.city'] = req.query.city;
    }

    // Price range filter
    if (req.query.minPrice || req.query.maxPrice) {
      query.price = {};
      if (req.query.minPrice) query.price.$gte = parseInt(req.query.minPrice);
      if (req.query.maxPrice) query.price.$lte = parseInt(req.query.maxPrice);
    }

    // Search by keyword
    if (req.query.q) {
      query.$text = { $search: req.query.q };
    }

    // Filter by urgent
    if (req.query.urgent === 'true') {
      query.isUrgent = true;
    }

    // Filter by delivery
    if (req.query.delivery === 'true') {
      query.hasDelivery = true;
    }

    // Sort options
    let sort = {};
    if (req.query.sort) {
      switch (req.query.sort) {
        case 'price_asc':
          sort = { price: 1 };
          break;
        case 'price_desc':
          sort = { price: -1 };
          break;
        case 'newest':
          sort = { createdAt: -1 };
          break;
        case 'oldest':
          sort = { createdAt: 1 };
          break;
        case 'most_viewed':
          sort = { views: -1 };
          break;
        default:
          sort = { createdAt: -1 };
      }
    } else {
      sort = { isUrgent: -1, createdAt: -1 };
    }

    const ads = await Ad.find(query)
      .populate('category', 'name slug icon')
      .populate('subcategory', 'name slug')
      .populate('seller', 'phoneNumber name avatar')
      .sort(sort)
      .limit(limit)
      .skip(skip);

    const total = await Ad.countDocuments(query);

    res.status(200).json({
      success: true,
      count: ads.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: ads
    });
  } catch (error) {
    console.error('Get ads error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching ads'
    });
  }
};

// @desc    Get single ad by ID
// @route   GET /api/ads/:id
// @access  Public
export const getAd = async (req, res) => {
  try {
    const ad = await Ad.findById(req.params.id)
      .populate('category', 'name slug icon attributes')
      .populate('subcategory', 'name slug')
      .populate('seller', 'phoneNumber name avatar');

    if (!ad) {
      return res.status(404).json({
        success: false,
        message: 'Ad not found'
      });
    }

    // Increment view count
    ad.views += 1;
    await ad.save();

    res.status(200).json({
      success: true,
      data: ad
    });
  } catch (error) {
    console.error('Get ad error:', error);
    
    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        message: 'Ad not found'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Create new ad
// @route   POST /api/ads
// @access  Private
export const createAd = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      subcategory,
      price,
      priceType,
      location,
      isUrgent,
      hasDelivery
    } = req.body;

    // Create ad object
    const adData = {
      title,
      description,
      category,
      subcategory,
      price,
      priceType,
      seller: req.user._id,
      location: {
        province: location.province,
        city: location.city,
        neighborhood: location.neighborhood,
        coordinates: location.coordinates
      },
      isUrgent: isUrgent || false,
      hasDelivery: hasDelivery || false
    };

    // Handle images if uploaded
    if (req.files && req.files.length > 0) {
      adData.images = req.files.map((file, index) => ({
        url: `/uploads/${file.filename}`,
        publicId: file.filename,
        isPrimary: index === 0
      }));
      adData.primaryImage = `/uploads/${req.files[0].filename}`;
    }

    const ad = await Ad.create(adData);

    // Update user's ad count
    await req.user.updateOne({ $inc: { adsCount: 1 } });

    // Send confirmation SMS
    await smsService.sendAdConfirmation(req.user.phoneNumber, title);

    res.status(201).json({
      success: true,
      message: 'Ad created successfully',
      data: ad
    });
  } catch (error) {
    console.error('Create ad error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating ad'
    });
  }
};

// @desc    Update ad
// @route   PUT /api/ads/:id
// @access  Private
export const updateAd = async (req, res) => {
  try {
    let ad = await Ad.findById(req.params.id);

    if (!ad) {
      return res.status(404).json({
        success: false,
        message: 'Ad not found'
      });
    }

    // Check ownership
    if (ad.seller.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this ad'
      });
    }

    ad = await Ad.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      message: 'Ad updated successfully',
      data: ad
    });
  } catch (error) {
    console.error('Update ad error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating ad'
    });
  }
};

// @desc    Delete ad
// @route   DELETE /api/ads/:id
// @access  Private
export const deleteAd = async (req, res) => {
  try {
    const ad = await Ad.findById(req.params.id);

    if (!ad) {
      return res.status(404).json({
        success: false,
        message: 'Ad not found'
      });
    }

    // Check ownership
    if (ad.seller.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this ad'
      });
    }

    // Soft delete
    ad.status = 'deleted';
    await ad.save();

    // Update user's ad count
    await req.user.updateOne({ $dec: { adsCount: 1 } });

    res.status(200).json({
      success: true,
      message: 'Ad deleted successfully'
    });
  } catch (error) {
    console.error('Delete ad error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting ad'
    });
  }
};

// @desc    Mark ad as sold
// @route   PATCH /api/ads/:id/sold
// @access  Private
export const markAsSold = async (req, res) => {
  try {
    const ad = await Ad.findById(req.params.id);

    if (!ad) {
      return res.status(404).json({
        success: false,
        message: 'Ad not found'
      });
    }

    if (ad.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    ad.status = 'sold';
    await ad.save();

    res.status(200).json({
      success: true,
      message: 'Ad marked as sold',
      data: ad
    });
  } catch (error) {
    console.error('Mark as sold error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get user's ads
// @route   GET /api/ads/my/ads
// @access  Private
export const getMyAds = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const skip = (page - 1) * limit;

    const ads = await Ad.find({ seller: req.user._id })
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip)
      .populate('category', 'name slug');

    const total = await Ad.countDocuments({ seller: req.user._id });

    res.status(200).json({
      success: true,
      count: ads.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: ads
    });
  } catch (error) {
    console.error('Get my ads error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};
