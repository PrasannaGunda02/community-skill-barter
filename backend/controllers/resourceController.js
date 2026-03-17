const Resource = require('../models/Resource');
const { awardPoints } = require('../utils/gamification');

// @desc    Create new resource
// @route   POST /api/resources
// @access  Private
const createResource = async (req, res) => {
  try {
    const { title, description, category, fileUrl, fileType, size } = req.body;

    const resource = new Resource({
      title,
      description,
      category,
      uploader: req.user.id,
      fileUrl,
      fileType,
      size
    });

    const createdResource = await resource.save();
    
    // Award Gamification Points for Uploading Resource
    await awardPoints(req.user.id, 'UPLOAD_RESOURCE');

    res.status(201).json(createdResource);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error creating resource' });
  }
};

// @desc    Get all resources
// @route   GET /api/resources
// @access  Public
const getResources = async (req, res) => {
  try {
    const filter = {};
    if (req.query.category) {
      filter.category = new RegExp(req.query.category, 'i');
    }
    if (req.query.search) {
      filter.$text = { $search: req.query.search };
    }

    const resources = await Resource.find(filter).populate('uploader', 'username firstName lastName profileDetails');
    res.json(resources);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching resources' });
  }
};

// @desc    Delete a resource
// @route   DELETE /api/resources/:id
// @access  Private
const deleteResource = async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id);

    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }

    if (resource.uploader.toString() !== req.user.id.toString() && req.user.role !== 'Admin') {
      return res.status(401).json({ message: 'Not authorized' });
    }

    await resource.deleteOne();
    res.json({ message: 'Resource removed' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error deleting resource' });
  }
};

module.exports = {
  createResource,
  getResources,
  deleteResource
};
