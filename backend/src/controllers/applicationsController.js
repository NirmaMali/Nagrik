const { z } = require('zod');
const mongoose = require('mongoose');
const Application = require('../models/Application');
const Citizen = require('../models/Citizen');
const Scheme = require('../models/Scheme');
const asyncHandler = require('../utils/asyncHandler');

const createApplicationSchema = z.object({
  citizenId: z.string().min(1),
  schemeId: z.string().min(1),
});

const updateStatusSchema = z.object({
  status: z.enum(['Submitted', 'Under Review', 'Approved', 'Rejected']),
});

const createApplication = asyncHandler(async (req, res) => {
  const parsed = createApplicationSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: 'Invalid application payload', errors: parsed.error.flatten() });
  }

  const { citizenId, schemeId } = parsed.data;

  if (!mongoose.isValidObjectId(citizenId) || !mongoose.isValidObjectId(schemeId)) {
    return res.status(400).json({ success: false, message: 'Citizen or scheme id is invalid' });
  }

  const citizen = await Citizen.findById(citizenId);
  if (!citizen) {
    return res.status(404).json({ success: false, message: 'Citizen not found' });
  }

  const scheme = await Scheme.findById(schemeId);
  if (!scheme) {
    return res.status(404).json({ success: false, message: 'Scheme not found' });
  }

  const existingApplication = await Application.findOne({ citizenId, schemeId });
  if (existingApplication) {
    return res.status(200).json({ success: true, data: existingApplication, message: 'Application already exists' });
  }

  const application = await Application.create({ citizenId, schemeId, status: 'Submitted', submittedAt: new Date(), updatedAt: new Date() });
  res.status(201).json({ success: true, data: application });
});

const getApplicationsByCitizenId = asyncHandler(async (req, res) => {
  const { citizenId } = req.params;
  if (!mongoose.isValidObjectId(citizenId)) {
    return res.status(400).json({ success: false, message: 'Citizen id is invalid' });
  }

  const applications = await Application.find({ citizenId }).sort({ updatedAt: -1 }).lean();
  res.json({ success: true, data: applications });
});

const updateApplicationStatus = asyncHandler(async (req, res) => {
  const parsed = updateStatusSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: 'Invalid status update', errors: parsed.error.flatten() });
  }

  const application = await Application.findById(req.params.id);
  if (!application) {
    return res.status(404).json({ success: false, message: 'Application not found' });
  }

  application.status = parsed.data.status;
  application.updatedAt = new Date();
  await application.save();

  res.json({ success: true, data: application });
});

module.exports = {
  createApplication,
  getApplicationsByCitizenId,
  updateApplicationStatus,
};
