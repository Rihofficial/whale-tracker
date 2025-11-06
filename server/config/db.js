// This file handles connecting to MongoDB
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB Connected Successfully');
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error.message);
    // Exit if database won't connect (app can't work without it)
    process.exit(1);
  }
};

module.exports = connectDB;