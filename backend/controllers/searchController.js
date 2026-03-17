const User = require('../models/User');
const SkillPost = require('../models/SkillPost');

const searchUsersAndSkills = async (req, res) => {
  try {
    const { category, level, location, rating, availability, searchType } = req.query;

    if (searchType === 'skillPosts') {
      const query = { isActive: true };

      if (category) query.category = new RegExp(category, 'i');
      if (level) query.skillLevel = level;
      if (availability) query.availability = new RegExp(availability, 'i');

      const posts = await SkillPost.find(query).populate({
        path: 'author',
        select: 'username firstName lastName averageRating profileDetails',
        match: location ? { 'profileDetails.location': new RegExp(location, 'i') } : undefined
      });

      // Filter out posts where author is null (due to location not matching)
      let filteredPosts = posts;
      if (location) {
         filteredPosts = posts.filter(post => post.author);
      }
      
      // If rating filter applied
      if (rating) {
        filteredPosts = filteredPosts.filter(post => post.author && post.author.averageRating >= Number(rating));
      }

      return res.json(filteredPosts);
    } 
    
    // Default: search users
    const query = {};
    if (location) query['profileDetails.location'] = new RegExp(location, 'i');
    if (rating) query.averageRating = { $gte: Number(rating) };

    const users = await User.find(query)
      .populate('skillsOffered')
      .populate('skillsWanted')
      .select('-password');

    res.json(users);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error during search' });
  }
};

module.exports = {
  searchUsersAndSkills
};
