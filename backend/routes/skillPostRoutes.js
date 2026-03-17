const express = require('express');
const router = express.Router();
const { 
  getSkillPosts, 
  getSkillPostById, 
  createSkillPost, 
  updateSkillPost, 
  deleteSkillPost 
} = require('../controllers/skillPostController');
const { protect } = require('../middlewares/authMiddleware');

router.route('/')
  .get(getSkillPosts)
  .post(protect, createSkillPost);

router.route('/:id')
  .get(getSkillPostById)
  .put(protect, updateSkillPost)
  .delete(protect, deleteSkillPost);

module.exports = router;
