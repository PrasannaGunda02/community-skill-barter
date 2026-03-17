const User = require('../models/User');

const awardPoints = async (userId, action) => {
  try {
    let pointsToAdd = 0;
    
    switch(action) {
      case 'COMPLETE_EXCHANGE':
        pointsToAdd = 100;
        break;
      case 'UPLOAD_RESOURCE':
        pointsToAdd = 20;
        break;
      case 'RECEIVE_5_STAR':
        pointsToAdd = 50;
        break;
      case 'HELP_BEGINNER':
        pointsToAdd = 30;
        break;
      default:
        pointsToAdd = 0;
    }

    if (pointsToAdd > 0) {
      const user = await User.findById(userId);
      if (user) {
        user.points += pointsToAdd;
        
        // Check for badges
        const newBadges = checkBadges(user, action);
        if (newBadges.length > 0) {
          // add unique badges
          newBadges.forEach(badge => {
            if (!user.badges.includes(badge)) {
              user.badges.push(badge);
            }
          });
        }
        
        // Calculate reputation (e.g., points / 10 + averageRating * 10)
        user.reputationScore = Math.floor(user.points / 10) + (user.averageRating * 10);
        
        await user.save();
      }
    }
  } catch(error) {
    console.error('Error awarding points:', error);
  }
};

const checkBadges = (user, action) => {
  const badges = [];
  
  // First Exchange
  if (action === 'COMPLETE_EXCHANGE' && user.points >= 100) {
    badges.push('First Exchange');
  }
  
  // Resource Contributor
  if (action === 'UPLOAD_RESOURCE' && user.points >= 20) {
    badges.push('Resource Contributor');
  }

  // Top Mentor (e.g., received multiple 5-star reviews)
  if (action === 'RECEIVE_5_STAR' && user.averageRating >= 4.5 && user.reviews && user.reviews.length >= 5) {
      badges.push('Top Mentor');
  }

  // Community Helper
  if (action === 'HELP_BEGINNER' && user.points >= 150) {
      badges.push('Community Helper');
  }

  // Skill Master (points > 500)
  if (user.points >= 500) {
      badges.push('Skill Master');
  }

  return badges;
};

module.exports = {
  awardPoints
};
