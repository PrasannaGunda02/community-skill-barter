const Skill = require('../models/Skill');
const User = require('../models/User');

const getSkills = async (req, res) => {
  try {
    const skills = await Skill.find({});
    res.json(skills);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createSkill = async (req, res) => {
  try {
    const { name, category } = req.body;
    const skillExists = await Skill.findOne({ name });
    
    if (skillExists) {
      return res.status(400).json({ message: 'Skill already exists' });
    }

    const skill = await Skill.create({ name, category });
    res.status(201).json(skill);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getSuggestedMatches = async (req, res) => {
  try {
    const currentUser = await User.findById(req.user._id);

    // Find users who have AT LEAST ONE intersecting skill (either offering what current user wants, or wanting what current user offers)
    const potentialMatches = await User.find({
      _id: { $ne: req.user._id },
      $or: [
        { skillsOffered: { $in: currentUser.skillsWanted } },
        { skillsWanted: { $in: currentUser.skillsOffered } }
      ]
    })
    .populate('skillsOffered', 'name category')
    .populate('skillsWanted', 'name category')
    .select('-password -__v -createdAt -updatedAt'); // Exclude sensitive/unneeded fields

    // Calculate Match Score
    const matchesWithScores = potentialMatches.map(user => {
      let score = 0;
      
      // Calculate how many desired skills this user offers
      const offeredMatches = user.skillsOffered.filter(skill => 
        currentUser.skillsWanted.includes(skill._id.toString())
      ).length;
      
      // Calculate how many of my offered skills this user wants
      const wantedMatches = user.skillsWanted.filter(skill => 
        currentUser.skillsOffered.includes(skill._id.toString())
      ).length;

      // Base it on a 100% scale. E.g., if they offer what I want AND want what I offer -> 100%
      // Just a simple heuristic for now.
      if (offeredMatches > 0 && wantedMatches > 0) score = 100;
      else if (offeredMatches > 0) score = 75; // They can teach me, but don't want to learn from me
      else if (wantedMatches > 0) score = 50; // They want to learn from me, but can't teach me

      // Convert mongoose document to JS object and add matchScore
      return {
        ...user.toObject(),
        matchScore: score
      };
    });

    // Sort descending by score
    matchesWithScores.sort((a, b) => b.matchScore - a.matchScore);

    res.json(matchesWithScores);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getTrendingSkills = async (req, res) => {
  try {
    const activeUsers = await User.find().select('skillsWanted');
    
    let skillCount = {};
    activeUsers.forEach(user => {
      user.skillsWanted.forEach(skillId => {
        skillCount[skillId] = (skillCount[skillId] || 0) + 1;
      });
    });

    const trendingSkillIds = Object.keys(skillCount)
      .sort((a, b) => skillCount[b] - skillCount[a])
      .slice(0, 5);

    const trendingSkills = await Skill.find({ _id: { $in: trendingSkillIds } });
    
    res.json(trendingSkills);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getSkills, createSkill, getSuggestedMatches, getTrendingSkills };
