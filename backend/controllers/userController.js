const User = require('../models/User');

const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .populate('skillsOffered', 'name category')
      .populate('skillsWanted', 'name category')
      .select('-password');
    if (user) {
      res.json(user);
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (user) {
      if (req.user._id.toString() !== user._id.toString() && req.user.role !== 'Admin') {
        return res.status(401).json({ message: 'Not authorized' });
      }

      user.username = req.body.username || user.username;
      user.firstName = req.body.firstName || user.firstName;
      user.lastName = req.body.lastName || user.lastName;
      user.phone = req.body.phone || user.phone;

      if (req.body.profileDetails) {
        user.profileDetails = { ...user.profileDetails, ...req.body.profileDetails };
      }
      
      if (req.body.skillsOffered) user.skillsOffered = req.body.skillsOffered;
      if (req.body.skillsWanted) user.skillsWanted = req.body.skillsWanted;
      if (req.body.portfolio) user.portfolio = req.body.portfolio;
      if (req.body.certificates) user.certificates = req.body.certificates;

      if (req.body.password) {
        user.password = req.body.password;
      }

      const updatedUser = await user.save();
      
      res.json({
        _id: updatedUser._id,
        username: updatedUser.username,
        firstName: updatedUser.firstName,
        lastName: updatedUser.lastName,
        phone: updatedUser.phone,
        email: updatedUser.email,
        profileDetails: updatedUser.profileDetails,
        skillsOffered: updatedUser.skillsOffered,
        skillsWanted: updatedUser.skillsWanted,
        portfolio: updatedUser.portfolio,
        certificates: updatedUser.certificates
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getLeaderboard = async (req, res) => {
  try {
    const users = await User.find({})
      .sort({ points: -1 })
      .limit(10)
      .select('username points profileDetails');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const verifyUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.isVerified = true;
    await user.save();
    res.json({ message: 'User verified successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const requestVerification = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.verificationDocument = req.body.verificationDocument;
    await user.save();
    res.json({ message: 'Verification document submitted. Pending Admin approval.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const searchUsers = async (req, res) => {
  try {
    const keyword = req.query.q
      ? {
          $or: [
            { firstName: { $regex: req.query.q, $options: 'i' } },
            { lastName: { $regex: req.query.q, $options: 'i' } },
            { 'profileDetails.location': { $regex: req.query.q, $options: 'i' } },
            { username: { $regex: req.query.q, $options: 'i' } }
          ]
        }
      : {};

    const users = await User.find({ ...keyword })
      .select('firstName lastName username profileDetails averageRating')
      .limit(10);
    
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getUserProfile, updateUserProfile, getLeaderboard, verifyUser, requestVerification, searchUsers };
