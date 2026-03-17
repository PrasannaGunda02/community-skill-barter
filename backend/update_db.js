const mongoose = require('mongoose');
const fs = require('fs');
require('dotenv').config();
const connectDB = require('./config/db');

async function updateUsers() {
  await connectDB();
  const demoUsers = JSON.parse(fs.readFileSync('../demo_data/users.json', 'utf8'));
  const db = mongoose.connection.db;
  
  for (const demoUser of demoUsers) {
    if (demoUser.profilePhoto) {
      await db.collection('users').updateOne(
        { username: demoUser.username },
        { $set: { profilePhoto: demoUser.profilePhoto } }
      );
    }
  }
  
  console.log('Successfully updated DB profile photos');
  process.exit(0);
}

updateUsers().catch((err) => {
  console.error(err);
  process.exit(1);
});
