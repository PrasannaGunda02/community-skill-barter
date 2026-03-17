const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
dotenv.config();

mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(async () => {
    const User = require('./models/User');
    const allUsers = await User.find({});
    
    // Create a NEW hash right now
    const salt = await bcrypt.genSalt(10);
    const newHash = await bcrypt.hash('password123', salt);
    
    console.log('Updating ' + allUsers.length + ' users... to password123');
    
    // Bypass the mongoose middleware hook for double-hashing
    await User.updateMany({}, { $set: { password: newHash } });

    console.log('All passwords successfully reset!');
    process.exit();
  });
