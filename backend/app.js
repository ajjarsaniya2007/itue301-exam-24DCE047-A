const express = require('express');
const cors = require('cors');
const requestLogger = require('./middleware/requestLogger');
const authRoutes = require('./routes/authRoutes');
const hubRoutes = require('./routes/hubRoutes');
const parcelRoutes = require('./routes/parcelRoutes');
const notFoundHandler = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

// Builds and configures the Express application with strict middleware ordering
function createApp() {
  const app = express();

  app.use(requestLogger);
  app.use(
    cors({
      exposedHeaders: ['X-Cache'],
    })
  );
  app.use(express.json());

  app.use('/api/v1/auth', authRoutes);
  app.use('/api/v1/hubs', hubRoutes);
  app.use('/api/v1/parcels', parcelRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = createApp;
