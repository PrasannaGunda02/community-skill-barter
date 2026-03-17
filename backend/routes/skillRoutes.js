const express = require('express');
const router = express.Router();
const { getSkills, createSkill, getSuggestedMatches, getTrendingSkills } = require('../controllers/skillController');
const { protect } = require('../middlewares/authMiddleware');

router.route('/').get(getSkills).post(protect, createSkill);
router.get('/suggested', protect, getSuggestedMatches);
router.get('/trending', getTrendingSkills);

module.exports = router;
