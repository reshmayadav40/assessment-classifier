const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const dotenv = require('dotenv');

dotenv.config();

const connectDB = async () => {
  try {
    // Try to connect to the provided MONGO_URI
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 2000, 
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    if (error.message.includes('ECONNREFUSED')) {
      console.info('Local MongoDB server not detected. Falling back to In-Memory DB...');
    } else {
      console.warn(`Primary MongoDB connection failed: ${error.message}`);
    }
    
    try {
      const mongod = await MongoMemoryServer.create();
      const uri = mongod.getUri();
      
      await mongoose.connect(uri);
      console.log(`In-Memory MongoDB Connected: ${uri}`);
    } catch (innerError) {
      console.error(`Failed to start in-memory MongoDB: ${innerError.message}`);
      process.exit(1);
    }
  }
};

module.exports = connectDB;
