const { z } = require('zod');
const mongoose = require('mongoose');
const Citizen = require('../models/Citizen');
const Scheme = require('../models/Scheme');
const asyncHandler = require('../utils/asyncHandler');
const { buildFallbackMatches, shortlistSchemes } = require('../services/matching');
const { rankSchemesWithOpenRouter } = require('../services/openrouter');
const { officialWebsiteBySchemeName } = require('../seed/seedHelpers');

const inlineProfileSchema = z.object({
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

async function resolveProfile(reqBody) {
  if (reqBody?.citizenId) {
    if (!mongoose.isValidObjectId(reqBody.citizenId)) {
      const error = new Error('Citizen id is invalid');
      error.statusCode = 400;
      throw error;
    }

    const citizen = await Citizen.findById(reqBody.citizenId).lean();
    if (!citizen) {
      const error = new Error('Citizen not found');
      error.statusCode = 404;
      throw error;
    }

    return citizen;
  }

  if (reqBody?.profile) {
    const parsed = inlineProfileSchema.safeParse(reqBody.profile);
    if (!parsed.success) {
      const error = new Error('Invalid inline profile');
      error.statusCode = 400;
      error.details = parsed.error.flatten();
      throw error;
    }

    return parsed.data;
  }

  const error = new Error('Provide citizenId or profile');
  error.statusCode = 400;
  throw error;
}

const matchSchemes = asyncHandler(async (req, res) => {
  const profile = await resolveProfile(req.body);
  const allSchemes = await Scheme.find().lean();
  const shortlistedSchemes = shortlistSchemes(profile, allSchemes);
  const baseMatches = buildFallbackMatches(profile, shortlistedSchemes.length > 0 ? shortlistedSchemes : allSchemes);

  if (baseMatches.length === 0) {
    return res.json({
      success: true,
      data: {
        citizenProfile: profile,
        matches: [],
        warning: 'No matching schemes found for this profile.',
      },
    });
  }

  try {
    const aiResult = await rankSchemesWithOpenRouter(profile, shortlistedSchemes.length > 0 ? shortlistedSchemes : allSchemes);
    const rankedMatches = aiResult.matches
      .map((match) => {
        const scheme = (shortlistedSchemes.length > 0 ? shortlistedSchemes : allSchemes).find((item) => String(item._id) === match.schemeId);
        if (!scheme) {
          return null;
        }

        return {
          schemeId: String(scheme._id),
          schemeName: scheme.name,
          department: scheme.department,
          officialWebsite: scheme.officialWebsite || officialWebsiteBySchemeName[scheme.name] || '',
          reason: match.reason,
          rank: match.rank || 1,
          requiredDocuments: scheme.requiredDocuments,
          applicationSteps: scheme.applicationSteps,
        };
      })
      .filter(Boolean);

    const finalMatches = rankedMatches.length > 0 ? rankedMatches : baseMatches.map((item) => ({
      schemeId: item.schemeId,
      schemeName: item.schemeName,
      reason: item.reason,
      rank: item.rank,
      officialWebsite: (shortlistedSchemes.length > 0 ? shortlistedSchemes : allSchemes).find((scheme) => String(scheme._id) === item.schemeId)?.officialWebsite || officialWebsiteBySchemeName[item.schemeName] || '',
      requiredDocuments: (shortlistedSchemes.length > 0 ? shortlistedSchemes : allSchemes).find((scheme) => String(scheme._id) === item.schemeId)?.requiredDocuments || [],
      applicationSteps: (shortlistedSchemes.length > 0 ? shortlistedSchemes : allSchemes).find((scheme) => String(scheme._id) === item.schemeId)?.applicationSteps || [],
    }));

    return res.json({
      success: true,
      data: {
        citizenProfile: profile,
        matches: finalMatches,
        aiUsed: true,
      },
    });
  } catch (error) {
    const fallbackSchemes = shortlistedSchemes.length > 0 ? shortlistedSchemes : allSchemes;
    const fallbackMatches = baseMatches.map((item) => {
      const scheme = fallbackSchemes.find((candidate) => String(candidate._id) === item.schemeId);
      return {
        schemeId: item.schemeId,
        schemeName: item.schemeName,
        reason: item.reason,
        rank: item.rank,
        officialWebsite: scheme?.officialWebsite || officialWebsiteBySchemeName[item.schemeName] || '',
        requiredDocuments: scheme?.requiredDocuments || [],
        applicationSteps: scheme?.applicationSteps || [],
      };
    });

    return res.json({
      success: true,
      data: {
        citizenProfile: profile,
        matches: fallbackMatches,
        aiUsed: false,
        warning: error.message,
      },
    });
  }
});

module.exports = {
  matchSchemes,
};
