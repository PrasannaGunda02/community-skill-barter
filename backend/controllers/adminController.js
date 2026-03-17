const User = require('../models/User');
const SkillPost = require('../models/SkillPost');
const ExchangeRequest = require('../models/ExchangeRequest');
const Resource = require('../models/Resource');

// @desc    Get Admin Analytics
// @route   GET /api/admin/analytics
// @access  Private/Admin
const getAnalytics = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const verifiedUsers = await User.countDocuments({ isVerified: true });
    
    const activeSkillPosts = await SkillPost.countDocuments({ isActive: true });
    
    const successfulExchanges = await ExchangeRequest.countDocuments({ status: 'Completed' });
    const pendingExchanges = await ExchangeRequest.countDocuments({ status: 'Pending' });

    const totalResources = await Resource.countDocuments();

    // Most popular skills (naive approach: aggregate on category of SkillPost)
    const popularCategories = await SkillPost.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    res.json({
      totalUsers,
      verifiedUsers,
      activeSkillPosts,
      successfulExchanges,
      pendingExchanges,
      totalResources,
      popularCategories
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching analytics' });
  }
};

// @desc    Get all users (for admin management)
// @route   GET /api/admin/users
// @access  Private/Admin
const getUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password');
    res.json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching users' });
  }
};

module.exports = {
  getAnalytics,
  getUsers
};
