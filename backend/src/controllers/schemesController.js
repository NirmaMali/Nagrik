const Scheme = require('../models/Scheme');
const asyncHandler = require('../utils/asyncHandler');

const listSchemes = asyncHandler(async (req, res) => {
  const schemes = await Scheme.find().sort({ name: 1 });
  res.json({ success: true, data: schemes });
});

const getSchemeById = asyncHandler(async (req, res) => {
  const scheme = await Scheme.findById(req.params.id);
  if (!scheme) {
    return res.status(404).json({ success: false, message: 'Scheme not found' });
  }

  res.json({ success: true, data: scheme });
});

module.exports = {
  listSchemes,
  getSchemeById,
};
