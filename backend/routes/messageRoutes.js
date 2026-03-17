const express = require('express');
const router = express.Router();
const { getChatHistory, saveMessage, deleteMessages } = require('../controllers/messageController');
const { protect } = require('../middlewares/authMiddleware');

router.route('/').post(protect, saveMessage).delete(protect, deleteMessages);
router.route('/:userId').get(protect, getChatHistory);

module.exports = router;
