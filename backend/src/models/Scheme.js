const mongoose = require('mongoose');

const requiredDocumentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const schemeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    department: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    officialWebsite: { type: String, trim: true, default: '' },
    eligibilityCriteria: {
      minIncome: { type: Number, default: null },
      maxIncome: { type: Number, default: null },
      occupation: [{ type: String, trim: true }],
      category: [{ type: String, trim: true }],
      location: [{ type: String, trim: true }],
      landOwnershipRequired: { type: Boolean, default: false },
    },
    requiredDocuments: { type: [requiredDocumentSchema], default: [] },
    applicationSteps: { type: [String], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Scheme', schemeSchema);
