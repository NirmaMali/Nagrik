const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let memoryServer;

async function connectDatabase() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const mongoUri = process.env.MONGO_URI;
  const databaseName = process.env.MONGO_DB_NAME || 'nagrik';
  let lastError;

  try {
    const connectionCandidates = [];

    if (mongoUri) {
      connectionCandidates.push(mongoUri);
    }

    connectionCandidates.push(`mongodb://127.0.0.1:27017/${databaseName}`);

    for (const candidate of connectionCandidates) {
      try {
        await mongoose.connect(candidate, { dbName: databaseName });
        return mongoose.connection;
      } catch (error) {
        lastError = error;
      }
    }

    memoryServer = await MongoMemoryServer.create();
    await mongoose.connect(memoryServer.getUri(), { dbName: databaseName });
    return mongoose.connection;
  } catch (error) {
    const finalError = error?.message || 'unknown error';
    const localFallbackError = lastError?.message ? ` Last fallback error: ${lastError.message}` : '';
    throw new Error(`Failed to connect to MongoDB: ${finalError}${localFallbackError}`);
  }
}

async function disconnectDatabase() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = undefined;
  }
}

module.exports = {
  connectDatabase,
  disconnectDatabase,
};
