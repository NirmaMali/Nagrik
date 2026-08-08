function normalize(value) {
  return String(value || '').trim().toLowerCase();
}

function profileLocationTerms(profile) {
  const state = normalize(profile?.location?.state || profile?.state);
  const district = normalize(profile?.location?.district || profile?.district);
  return [state, district].filter(Boolean);
}

function schemeLocationTerms(scheme) {
  return (scheme?.eligibilityCriteria?.location || []).map(normalize).filter(Boolean);
}

function matchesLocation(profile, scheme) {
  const schemeTerms = schemeLocationTerms(scheme);
  if (schemeTerms.length === 0) {
    return true;
  }

  const profileTerms = profileLocationTerms(profile);
  if (profileTerms.length === 0) {
    return false;
  }

  return schemeTerms.some((term) => {
    if (term === 'all india' || term === 'india' || term === 'national') {
      return true;
    }
    return profileTerms.some((profileTerm) => profileTerm.includes(term) || term.includes(profileTerm));
  });
}

function matchesList(profileValue, allowedValues) {
  if (!Array.isArray(allowedValues) || allowedValues.length === 0) {
    return true;
  }

  const normalizedProfile = normalize(profileValue);
  return allowedValues.map(normalize).some((allowed) => {
    if (!allowed) {
      return false;
    }
    return normalizedProfile.includes(allowed) || allowed.includes(normalizedProfile);
  });
}

function matchesIncome(profile, scheme) {
  const income = Number(profile?.monthlyIncome ?? profile?.income);
  const minIncome = scheme?.eligibilityCriteria?.minIncome;
  const maxIncome = scheme?.eligibilityCriteria?.maxIncome;

  if (Number.isFinite(minIncome) && income < minIncome) {
    return false;
  }
  if (Number.isFinite(maxIncome) && income > maxIncome) {
    return false;
  }
  return true;
}

function matchesLandOwnership(profile, scheme) {
  if (!scheme?.eligibilityCriteria?.landOwnershipRequired) {
    return true;
  }
  return Boolean(profile?.ownsLand);
}

function isSchemeEligible(profile, scheme) {
  return (
    matchesIncome(profile, scheme) &&
    matchesList(profile?.occupation, scheme?.eligibilityCriteria?.occupation) &&
    matchesList(profile?.category, scheme?.eligibilityCriteria?.category) &&
    matchesLocation(profile, scheme) &&
    matchesLandOwnership(profile, scheme)
  );
}

function scoreScheme(profile, scheme) {
  let score = 0;

  if (matchesIncome(profile, scheme)) {
    score += 2;
  }

  if (matchesList(profile?.occupation, scheme?.eligibilityCriteria?.occupation)) {
    score += 2;
  }

  if (matchesList(profile?.category, scheme?.eligibilityCriteria?.category)) {
    score += 2;
  }

  if (matchesLocation(profile, scheme)) {
    score += 2;
  }

  if (matchesLandOwnership(profile, scheme)) {
    score += 1;
  }

  return score;
}

function buildDeterministicReason(profile, scheme) {
  const reasons = [];
  const income = Number(profile?.monthlyIncome ?? profile?.income);
  const minIncome = scheme?.eligibilityCriteria?.minIncome;
  const maxIncome = scheme?.eligibilityCriteria?.maxIncome;

  if (Number.isFinite(minIncome) || Number.isFinite(maxIncome)) {
    const incomeText = `your monthly income of ₹${income.toLocaleString('en-IN')}`;
    if (Number.isFinite(minIncome) && Number.isFinite(maxIncome)) {
      reasons.push(`${incomeText} falls inside the scheme's income band`);
    } else if (Number.isFinite(maxIncome)) {
      reasons.push(`${incomeText} is below the scheme's income cap`);
    } else {
      reasons.push(`${incomeText} meets the scheme's minimum income requirement`);
    }
  }

  if (matchesList(profile?.occupation, scheme?.eligibilityCriteria?.occupation)) {
    reasons.push(`your occupation matches the scheme`);
  }

  if (matchesList(profile?.category, scheme?.eligibilityCriteria?.category)) {
    reasons.push(`your category is covered`);
  }

  if (matchesLocation(profile, scheme)) {
    reasons.push(`the scheme is available in your location`);
  }

  if (scheme?.eligibilityCriteria?.landOwnershipRequired) {
    reasons.push(profile?.ownsLand ? 'you own land, which the scheme requires' : 'the scheme expects land ownership');
  }

  if (reasons.length === 0) {
    reasons.push("your profile fits the scheme's broad eligibility rules");
  }

  return reasons.slice(0, 2).join('; ');
}

function buildFallbackMatches(profile, schemes) {
  return schemes
    .map((scheme) => ({
      schemeId: String(scheme._id),
      schemeName: scheme.name,
      reason: buildDeterministicReason(profile, scheme),
      score: scoreScheme(profile, scheme),
    }))
    .sort((left, right) => right.score - left.score)
    .slice(0, 5)
    .map((item, index) => ({
      ...item,
      rank: index + 1,
    }));
}

function shortlistSchemes(profile, schemes) {
  return schemes.filter((scheme) => isSchemeEligible(profile, scheme));
}

module.exports = {
  shortlistSchemes,
  buildFallbackMatches,
  scoreScheme,
  isSchemeEligible,
};
