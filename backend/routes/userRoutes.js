const express = require('express');
const router = express.Router();
const { getUserProfile, updateUserProfile, getLeaderboard, verifyUser, requestVerification, searchUsers } = require('../controllers/userController');
const { addReview } = require('../controllers/reviewController');
const { protect, admin } = require('../middlewares/authMiddleware');

router.get('/leaderboard', getLeaderboard);
router.get('/search', searchUsers); // Placed before /:id
router.route('/:id').get(getUserProfile).put(protect, updateUserProfile);
router.put('/profile/verify-request', protect, requestVerification);
router.route('/:id/verify').put(protect, admin, verifyUser);
router.route('/:id/rate').post(protect, addReview);

module.exports = router;
