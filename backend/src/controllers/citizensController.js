const { z } = require('zod');
const Citizen = require('../models/Citizen');
const asyncHandler = require('../utils/asyncHandler');

const citizenSchema = z.object({
  age: z.coerce.number().int().min(0).max(120),
  monthlyIncome: z.coerce.number().min(0),
  occupation: z.string().min(1),
  location: z.object({
    state: z.string().min(1),
    district: z.string().min(1),
  }),
  category: z.string().min(1),
  ownsLand: z.coerce.boolean(),
});

const createCitizen = asyncHandler(async (req, res) => {
  const parsed = citizenSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: 'Invalid citizen profile',
      errors: parsed.error.flatten(),
    });
  }

  const citizen = await Citizen.create(parsed.data);
  res.status(201).json({ success: true, data: citizen });
});

module.exports = {
  createCitizen,
};
