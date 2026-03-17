const User = require('../models/User');

const getLeaderboard = async (req, res) => {
  try {
    const users = await User.find({})
      .select('username firstName lastName points averageRating badges profileDetails')
      .sort({ points: -1 }) // Sort by points descending
      .limit(50); // Top 50

    res.json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching leaderboard' });
  }
}

module.exports = {
  getLeaderboard
};
