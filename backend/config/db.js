const mongoose = require('mongoose');

module.exports = async function connectDB() {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/pulse-fitness';
  try {
    await mongoose.connect(uri);
    console.log(
      `MongoDB connected successfully: ${mongoose.connection.host}:${mongoose.connection.port}/${mongoose.connection.name}`
    );
  } catch (err) {
    console.error('MongoDB connection failed:', err.message);
    console.error('Make sure MongoDB is running and open MongoDB Compass with the same MONGO_URI.');
    process.exit(1);
  }
};
