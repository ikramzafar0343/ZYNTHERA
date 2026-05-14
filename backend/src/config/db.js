const mongoose = require('mongoose');
const dns = require('dns');

// Force IPv4 first for Atlas connection stability in some network environments
if (dns.setDefaultResultOrder) {
  dns.setDefaultResultOrder('ipv4first');
}

const connectDB = async () => {
  try {
    mongoose.set('bufferCommands', false);
    // If MongoDB is not running, we catch the error but don't exit the process
    // so that the API can still respond to other requests or show a meaningful error
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    console.log('Ensure MONGODB_URI is correct (MongoDB Atlas connection string or local mongodb://127.0.0.1:27017/...)');
    // Don't exit process in development to allow other parts of the app to run
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    }
  }
};

module.exports = connectDB;
