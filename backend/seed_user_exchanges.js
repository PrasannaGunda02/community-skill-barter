const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(async () => {
    const User = require('./models/User');
    const Skill = require('./models/Skill');
    const ExchangeRequest = require('./models/ExchangeRequest');
    
    const allUsers = await User.find({}).sort({ createdAt: -1 }).limit(10);
    const currentUser = allUsers.find(u => u.email.includes('prasanna')) || allUsers[0]; 

    if (!currentUser) {
        console.log('No users found in database.');
        process.exit();
    }
    
    console.log('Linking 5 demo requests to user:', currentUser.email);

    const mockUsers = await User.find({ _id: { $ne: currentUser._id } }).limit(5);
    const skills = await Skill.find().limit(5);
    
    if (mockUsers.length >= 5 && skills.length >= 4) {
        // Create 3 incoming requests
        await ExchangeRequest.create({ sender: mockUsers[0]._id, receiver: currentUser._id, offeredSkill: skills[0]._id, requestedSkill: skills[1]._id, status: 'Pending' });
        await ExchangeRequest.create({ sender: mockUsers[1]._id, receiver: currentUser._id, offeredSkill: skills[1]._id, requestedSkill: skills[0]._id, status: 'Accepted' });
        await ExchangeRequest.create({ sender: mockUsers[2]._id, receiver: currentUser._id, offeredSkill: skills[2]._id, requestedSkill: skills[3]._id, status: 'Pending' });
        
        // Create 2 outgoing requests
        await ExchangeRequest.create({ sender: currentUser._id, receiver: mockUsers[3]._id, offeredSkill: skills[3]._id, requestedSkill: skills[2]._id, status: 'Pending' });
        await ExchangeRequest.create({ sender: currentUser._id, receiver: mockUsers[4]._id, offeredSkill: skills[4]._id, requestedSkill: skills[2]._id, status: 'Completed' });
        
        console.log('Successfully created exchanges!');
    } else {
        console.log('Not enough mock users or skills to link.');
    }
    process.exit();
  });
