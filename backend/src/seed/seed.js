require('dotenv').config();
const mongoose = require('mongoose');
const { connectDatabase, disconnectDatabase } = require('../config/db');
const { resetAndSeedDatabase, seedData } = require('./seedHelpers');

async function seed() {
  await connectDatabase();

  await resetAndSeedDatabase();

  console.log(`Seeded ${seedData.length} schemes into ${mongoose.connection.name} database.`);

  await disconnectDatabase();
}

seed()
  .then(() => process.exit(0))
  .catch(async (error) => {
    console.error('Seed failed:', error.message);
    await disconnectDatabase().catch(() => {});
    process.exit(1);
  });
