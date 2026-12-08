const mongoose = require('mongoose');

// Connects Express to MongoDB using the URI from environment variables
async function connectDatabase() {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error('MONGO_URI is missing in environment variables');
  }

  await mongoose.connect(mongoUri);
  console.log('[DB] Connected to MongoDB');
}

module.exports = connectDatabase;
