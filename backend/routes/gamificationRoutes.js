const express = require('express');
const router = express.Router();
const { getLeaderboard } = require('../controllers/gamificationController');

// @route   GET /api/leaderboard
// @desc    Get top users by points
// @access  Public
router.get('/', getLeaderboard);

module.exports = router;
