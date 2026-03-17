require('dotenv').config();
const mongoose = require('mongoose');

const uri = process.env.MONGO_URI;

console.log("Attempting to connect to:", uri.replace(/:([^:@]{3,})@/, ':***@')); 

mongoose.connect(uri)
  .then(() => {
    console.log("SUCCESSFULLY connected to MongoDB!");
    process.exit(0);
  })
  .catch((err) => {
    console.error("CONNECTION ERROR:", err);
    process.exit(1);
  });
