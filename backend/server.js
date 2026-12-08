require('dotenv').config();
const connectDatabase = require('./config/db');
const createApp = require('./app');

// Register the notification listener once at application startup
require('./listeners/notificationListener');

// Starts the database connection and Express HTTP server
async function startServer() {
  try {
    await connectDatabase();
    const app = createApp();
    const port = process.env.PORT || 5000;

    app.listen(port, () => {
      console.log(`[SERVER] SwiftParcel API listening on port ${port}`);
    });
  } catch (err) {
    console.error('[SERVER] Failed to start:', err.message);
    process.exit(1);
  }
}

startServer();
