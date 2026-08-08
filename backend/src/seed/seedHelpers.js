const Scheme = require('../models/Scheme');
const Citizen = require('../models/Citizen');
const Application = require('../models/Application');
const seedData = require('./schemes-seed-data.json');

const officialWebsiteBySchemeName = {
  'PM-KISAN': 'https://pmkisan.gov.in/',
  'Ayushman Bharat PM-JAY': 'https://pmjay.gov.in/',
  'Pradhan Mantri Ujjwala Yojana': 'https://www.pmuy.gov.in/',
  'Pradhan Mantri Awas Yojana Gramin': 'https://pmayg.nic.in/netiay/home.aspx',
  'Pradhan Mantri Mudra Yojana': 'https://www.mudra.org.in/',
  'National Scholarship Portal - Central Sector Scheme': 'https://scholarships.gov.in/',
  'Stand-Up India': 'https://www.standupmitra.in/',
  'PM SVANidhi': 'https://pmsvanidhi.mohua.gov.in/',
  'Gruha Lakshmi': 'https://sevasindhu.karnataka.gov.in/',
  'Shakti': 'https://transport.karnataka.gov.in/',
  'Yuva Nidhi': 'https://sevasindhu.karnataka.gov.in/',
  'Ksheera Bhagya': 'https://wcd.karnataka.gov.in/',
  'Anna Bhagya': 'https://ahara.karnataka.gov.in/',
};

function addOfficialWebsiteFields(schemes) {
  return schemes.map((scheme) => ({
    ...scheme,
    officialWebsite: scheme.officialWebsite || officialWebsiteBySchemeName[scheme.name] || '',
  }));
}

async function resetAndSeedDatabase() {
  await Promise.all([
    Scheme.deleteMany({}),
    Citizen.deleteMany({}),
    Application.deleteMany({}),
  ]);

  await Scheme.insertMany(addOfficialWebsiteFields(seedData));
  return seedData.length;
}

async function ensureOfficialWebsiteFields() {
  await Promise.all(
    Object.entries(officialWebsiteBySchemeName).map(([schemeName, officialWebsite]) =>
      Scheme.updateOne(
        { name: schemeName, $or: [{ officialWebsite: { $exists: false } }, { officialWebsite: '' }] },
        { $set: { officialWebsite } }
      )
    )
  );
}

async function seedDefaultSchemesIfNeeded() {
  const existingCount = await Scheme.countDocuments();
  if (existingCount > 0) {
    await ensureOfficialWebsiteFields();
    return { seeded: false, count: existingCount };
  }

  const count = await resetAndSeedDatabase();
  return { seeded: true, count };
}

module.exports = {
  seedData,
  resetAndSeedDatabase,
  seedDefaultSchemesIfNeeded,
  ensureOfficialWebsiteFields,
  officialWebsiteBySchemeName,
};
