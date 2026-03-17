const User = require('../models/User');

const getMatches = async (req, res) => {
  try {
    const currentUser = await User.findById(req.user.id)
      .populate('skillsOffered')
      .populate('skillsWanted');

    if (!currentUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    // AI-Based Skill Matching algorithm (Scoring logic)
    // 1. Get all other users
    const allUsers = await User.find({ _id: { $ne: req.user.id } })
      .populate('skillsOffered')
      .populate('skillsWanted')
      .select('-password');

    const matches = allUsers.map(user => {
      let score = 0;

      // Check if this user offers any skill that current user wants
      const offersWantedSkills = user.skillsOffered.filter(skill => 
        currentUser.skillsWanted.some(wanted => wanted._id.equals(skill._id))
      );
      score += offersWantedSkills.length * 40; // Max 40%

      // Check if this user wants any skill that current user offers
      const wantsOfferedSkills = user.skillsWanted.filter(skill => 
        currentUser.skillsOffered.some(offered => offered._id.equals(skill._id))
      );
      score += wantsOfferedSkills.length * 40; // Max 40%

      // Rating bonus (up to 10%)
      if (user.averageRating) {
        score += (user.averageRating / 5) * 10;
      }

      // Add small baseline to prevent 0% if some overlap exists but not caught by above
      if (offersWantedSkills.length > 0 || wantsOfferedSkills.length > 0) {
          score += 5;
      }

      // Cap at 99%
      const matchPercentage = Math.min(Math.round(score), 99);

      return {
        user,
        matchPercentage,
        offersWantedSkills,
        wantsOfferedSkills
      };
    }).filter(match => match.matchPercentage > 20); // Only return matches above 20%

    // Sort by match percentage
    matches.sort((a, b) => b.matchPercentage - a.matchPercentage);

    res.json(matches);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching matches' });
  }
};

module.exports = {
  getMatches
};
