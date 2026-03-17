const User = require('../models/User');

const addReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const userToReview = await User.findById(req.params.id);

    if (!userToReview) {
      return res.status(404).json({ message: 'User not found' });
    }

    const alreadyReviewed = userToReview.reviews.find(
      r => r.reviewer.toString() === req.user._id.toString()
    );

    if (alreadyReviewed) {
      return res.status(400).json({ message: 'You have already reviewed this user' });
    }

    const review = {
      reviewer: req.user._id,
      rating: Number(rating),
      comment
    };

    userToReview.reviews.push(review);

    userToReview.averageRating =
      userToReview.reviews.reduce((acc, item) => item.rating + acc, 0) /
      userToReview.reviews.length;

    userToReview.points += Number(rating);

    await userToReview.save();
    res.status(201).json({ message: 'Review added' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { addReview };
