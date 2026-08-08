require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { connectDatabase } = require('./config/db');
const citizensRoutes = require('./routes/citizensRoutes');
const schemesRoutes = require('./routes/schemesRoutes');
const matchRoutes = require('./routes/matchRoutes');
const applicationsRoutes = require('./routes/applicationsRoutes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');
const { seedDefaultSchemesIfNeeded } = require('./seed/seedHelpers');

const app = express();
const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Nagrik backend is healthy' });
});

app.use('/api/citizens', citizensRoutes);
app.use('/api/schemes', schemesRoutes);
app.use('/api/match', matchRoutes);
app.use('/api/applications', applicationsRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

const port = Number(process.env.PORT || 5000);

async function startServer() {
  await connectDatabase();
  if (!process.env.MONGO_URI) {
    await seedDefaultSchemesIfNeeded();
  }
  const server = app.listen(port, () => {
    console.log(`Nagrik backend listening on port ${port}`);
  });

  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`Port ${port} is already in use. Stop the existing process or change PORT.`);
      process.exit(1);
    }

    console.error('Server failed to start:', error.message);
    process.exit(1);
  });
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  });
}

module.exports = app;
