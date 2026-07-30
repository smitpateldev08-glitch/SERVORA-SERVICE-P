import mongoose from 'mongoose';

const connectDB = async (mongoUri) => {
  try {
    await mongoose.connect(mongoUri || process.env.MONGO_URI);
    console.log('MongoDB Connected successfully');
    return mongoose.connection;
  } catch (error) {
    console.error('Database connection Error:', error.message);
    process.exit(1); // Stop the server if the database fails to connect
  }
};

export default connectDB;