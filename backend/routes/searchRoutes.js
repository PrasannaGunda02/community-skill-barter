const express = require('express');
const router = express.Router();
const { searchUsersAndSkills } = require('../controllers/searchController');
const { protect } = require('../middlewares/authMiddleware');

// @route   GET /api/search
// @desc    Advanced search for skills and users
// @access  Private
router.get('/', protect, searchUsersAndSkills);

module.exports = router;
