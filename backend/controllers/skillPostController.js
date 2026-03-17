const SkillPost = require('../models/SkillPost');

// @desc    Get all active skill posts with optional filtering & search
// @route   GET /api/skillposts
// @access  Public
const getSkillPosts = async (req, res) => {
  try {
    const { keyword, category, type } = req.query;
    
    // Build query object
    let query = { isActive: true };
    
    if (keyword) {
      query.$text = { $search: keyword };
    }
    if (category) {
      query.category = category;
    }
    if (type) {
      query.skillType = type;
    }

    const posts = await SkillPost.find(query)
      .populate('author', 'username firstName lastName profileDetails averageRating isVerified')
      .sort({ createdAt: -1 });
      
    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single skill post
// @route   GET /api/skillposts/:id
// @access  Public
const getSkillPostById = async (req, res) => {
  try {
    const post = await SkillPost.findById(req.params.id)
      .populate('author', 'username firstName lastName profileDetails averageRating isVerified');
      
    if (post) {
      res.json(post);
    } else {
      res.status(404).json({ message: 'Skill post not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a skill post
// @route   POST /api/skillposts
// @access  Private
const createSkillPost = async (req, res) => {
  try {
    const { title, description, category, tags, skillType, image } = req.body;
    
    const post = new SkillPost({
      title,
      description,
      category,
      tags: tags || [],
      skillType,
      image: image || '',
      author: req.user._id
    });

    const createdPost = await post.save();
    res.status(201).json(createdPost);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a skill post
// @route   PUT /api/skillposts/:id
// @access  Private
const updateSkillPost = async (req, res) => {
  try {
    const post = await SkillPost.findById(req.params.id);

    if (post) {
      // Check authorization
      if (post.author.toString() !== req.user._id.toString() && req.user.role !== 'Admin') {
        return res.status(401).json({ message: 'User not authorized to update this post' });
      }

      post.title = req.body.title || post.title;
      post.description = req.body.description || post.description;
      post.category = req.body.category || post.category;
      post.tags = req.body.tags || post.tags;
      post.skillType = req.body.skillType || post.skillType;
      post.image = req.body.image !== undefined ? req.body.image : post.image;
      post.isActive = req.body.isActive !== undefined ? req.body.isActive : post.isActive;

      const updatedPost = await post.save();
      res.json(updatedPost);
    } else {
      res.status(404).json({ message: 'Skill post not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a skill post
// @route   DELETE /api/skillposts/:id
// @access  Private
const deleteSkillPost = async (req, res) => {
  try {
    const post = await SkillPost.findById(req.params.id);

    if (post) {
      // Check authorization
      if (post.author.toString() !== req.user._id.toString() && req.user.role !== 'Admin') {
        return res.status(401).json({ message: 'User not authorized to delete this post' });
      }

      await post.deleteOne();
      res.json({ message: 'Skill post removed' });
    } else {
      res.status(404).json({ message: 'Skill post not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getSkillPosts,
  getSkillPostById,
  createSkillPost,
  updateSkillPost,
  deleteSkillPost
};
