const express = require('express');
const router = express.Router();
const { generateRoadmap } = require('../controllers/roadmapController');
const { protect } = require('../middlewares/authMiddleware');

router.get('/:skillName', protect, generateRoadmap);

module.exports = router;
