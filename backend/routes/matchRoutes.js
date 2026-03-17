const express = require('express');
const router = express.Router();
const { getMatches } = require('../controllers/matchController');
const { protect } = require('../middlewares/authMiddleware');

// @route   GET /api/matches
// @desc    Get AI-based skill matches for current user
// @access  Private
router.get('/', protect, getMatches);

module.exports = router;
