const crypto = require('crypto');
const { z } = require('zod');

const openRouterResponseSchema = z.object({
  matches: z.array(
    z.object({
      schemeId: z.string().min(1),
      reason: z.string().min(1),
      rank: z.number().int().positive().optional(),
    })
  ),
});

const cachedResults = new Map();
const cacheTtlMs = 10 * 60 * 1000;

function createCacheKey(profile, schemes) {
  const payload = JSON.stringify({
    profile,
    schemes: schemes.map((scheme) => ({
      id: String(scheme._id),
      name: scheme.name,
      department: scheme.department,
      eligibilityCriteria: scheme.eligibilityCriteria,
    })),
  });

  return crypto.createHash('sha256').update(payload).digest('hex');
}

function getCachedResult(key) {
  const cached = cachedResults.get(key);
  if (!cached) {
    return null;
  }

  if (Date.now() - cached.timestamp > cacheTtlMs) {
    cachedResults.delete(key);
    return null;
  }

  return cached.value;
}

function setCachedResult(key, value) {
  cachedResults.set(key, {
    timestamp: Date.now(),
    value,
  });
}

function buildPrompt(profile, schemes) {
  const schemeSummary = schemes.map((scheme, index) => ({
    index: index + 1,
    id: String(scheme._id),
    name: scheme.name,
    department: scheme.department,
    description: scheme.description,
    eligibilityCriteria: scheme.eligibilityCriteria,
    requiredDocuments: scheme.requiredDocuments,
  }));

  return [
    'You are Nagrik, an Indian public-scheme eligibility assistant.',
    'Return only valid JSON and no markdown fences.',
    'Choose only from the provided schemes and keep reasons short, plain, and citizen-friendly.',
    'Output schema: {"matches":[{"schemeId":"string","reason":"string","rank":number}]}',
    'Rank the best matches first. If nothing is a strong fit, still return the top most relevant schemes from the shortlist.',
    '',
    `Citizen profile: ${JSON.stringify(profile)}`,
    `Shortlisted schemes: ${JSON.stringify(schemeSummary)}`,
  ].join('\n');
}

async function rankSchemesWithOpenRouter(profile, schemes) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    const error = new Error('OPENROUTER_API_KEY is missing');
    error.statusCode = 503;
    throw error;
  }

  const cacheKey = createCacheKey(profile, schemes);
  const cached = getCachedResult(cacheKey);
  if (cached) {
    return cached;
  }

  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': process.env.OPENROUTER_REFERER || 'http://localhost:5173',
      'X-Title': process.env.OPENROUTER_TITLE || 'Nagrik',
    },
    body: JSON.stringify({
      model: process.env.OPENROUTER_MODEL || 'meta-llama/llama-3.3-70b-instruct:free',
      messages: [
        { role: 'system', content: 'Respond with valid JSON only.' },
        { role: 'user', content: buildPrompt(profile, schemes) },
      ],
      temperature: 0.2,
    }),
  });

  if (!response.ok) {
    const responseText = await response.text();
    const error = new Error(
      response.status === 429
        ? 'OpenRouter rate limit reached. Please try again in a moment.'
        : response.status === 402
          ? 'The configured OpenRouter model is unavailable on the free tier. Update OPENROUTER_MODEL.'
          : `OpenRouter request failed with status ${response.status}`
    );
    error.statusCode = response.status === 429 ? 429 : 503;
    error.details = responseText;
    throw error;
  }

  const payload = await response.json();
  const content = payload?.choices?.[0]?.message?.content;

  if (typeof content !== 'string' || !content.trim()) {
    const error = new Error('OpenRouter returned an empty response');
    error.statusCode = 502;
    throw error;
  }

  let parsed;
  try {
    parsed = JSON.parse(content);
  } catch (error) {
    const parseError = new Error('OpenRouter returned malformed JSON');
    parseError.statusCode = 502;
    parseError.details = content;
    throw parseError;
  }

  const validated = openRouterResponseSchema.parse(parsed);
  setCachedResult(cacheKey, validated);
  return validated;
}

module.exports = {
  rankSchemesWithOpenRouter,
};
