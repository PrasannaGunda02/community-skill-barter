const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

dotenv.config();

const User = require('./models/User');
const Skill = require('./models/Skill');
const ExchangeRequest = require('./models/ExchangeRequest');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
    console.log('Connected to DB');

    // Wipe specific collections
    await User.deleteMany({});
    await Skill.deleteMany({});
    await ExchangeRequest.deleteMany({});

    // Read JSON
    const dataDir = path.join(__dirname, '../demo_data');
    const skillsJson = JSON.parse(fs.readFileSync(path.join(dataDir, 'skills.json')));
    const usersJson = JSON.parse(fs.readFileSync(path.join(dataDir, 'users.json')));
    const exchangesJson = JSON.parse(fs.readFileSync(path.join(dataDir, 'exchanges.json')));
    const reviewsJson = JSON.parse(fs.readFileSync(path.join(dataDir, 'reviews.json')));

    // 1. Insert Skills
    const skillMap = {};
    for (const s of skillsJson) {
      const created = await Skill.create({ name: s.name, category: s.category || 'Technology' });
      skillMap[s.name] = created._id;
      skillMap[s.name.toLowerCase()] = created._id;
    }
    console.log(`Inserted ${Object.keys(skillMap).length / 2} skills`);

    // 2. Insert Users
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);
    
    const userMap = {}; // Maps 'u1' -> mongo _id

    for (const u of usersJson) {
      const nameParts = u.fullName.split(' ');
      const fName = nameParts[0] || 'User';
      const lName = nameParts.slice(1).join(' ') || 'Name';

      const offered = (u.skillsOffered || []).map(sk => skillMap[sk] || skillMap[sk.toLowerCase()]).filter(Boolean);
      const wanted = (u.skillsWanted || []).map(sk => skillMap[sk] || skillMap[sk.toLowerCase()]).filter(Boolean);

      const dbUser = await User.create({
        username: u.username,
        firstName: fName,
        lastName: lName,
        email: `${u.username}@example.com`,
        phone: '9876543210',
        password: 'password123',
        profileDetails: {
          bio: u.bio,
          location: `${u.city}, ${u.state}`,
          avatar: u.profilePhoto
        },
        skillsOffered: offered,
        skillsWanted: wanted,
        averageRating: u.rating ? parseFloat(u.rating) : 0,
        points: u.completedExchanges * 10 || 0,
        isVerified: true
      });
      userMap[u.id] = dbUser._id;
    }
    
    // Add an explicit Admin user
    const adminUser = await User.create({
      username: 'admin',
      firstName: 'System',
      lastName: 'Admin',
      email: 'admin@skillbarter.com',
      phone: '0000000000',
      password: 'password123',
      role: 'Admin',
      isVerified: true
    });
    console.log('Created Admin User: admin@skillbarter.com / password123');

    console.log(`Inserted ${Object.keys(userMap).length} users`);

    // Now update reviews since we need reviewer ObjectIds
    for (const u of usersJson) {
        const userReviews = reviewsJson.filter(r => r.revieweeId === u.id);
        if (userReviews.length > 0) {
            const reviewsToPush = userReviews.map(r => ({
                reviewer: userMap[r.reviewerId],
                rating: r.rating,
                comment: r.comment
            })).filter(r => r.reviewer);
            await User.findByIdAndUpdate(userMap[u.id], { $push: { reviews: { $each: reviewsToPush } } });
        }
    }

    // 3. Insert Exchanges
    for (const ex of exchangesJson) {
      const senderDbId = userMap[ex.senderId];
      const receiverDbId = userMap[ex.receiverId];
      const offSkId = skillMap[ex.skillOffered] || skillMap[ex.skillOffered.toLowerCase()];
      const reqSkId = skillMap[ex.skillRequested] || skillMap[ex.skillRequested.toLowerCase()];

      if (senderDbId && receiverDbId && offSkId && reqSkId) {
          let st = ex.status;
          if (st === 'Declined') st = 'Rejected';
          await ExchangeRequest.create({
            sender: senderDbId,
            receiver: receiverDbId,
            offeredSkill: offSkId,
            requestedSkill: reqSkId,
            status: ['Pending', 'Accepted', 'Rejected', 'Completed'].includes(st) ? st : 'Pending'
          });
      }
    }
    console.log('Inserted exchanges');

    console.log('Successfully seeded JSON to MongoDB!');
    process.exit();
  } catch(err) {
    console.error(err);
    process.exit(1);
  }
};

seedData();
