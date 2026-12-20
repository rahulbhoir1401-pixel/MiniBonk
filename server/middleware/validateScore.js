function isNonNegativeFiniteNumber(val) {
  return typeof val === 'number' && Number.isFinite(val) && val >= 0;
}

export function validateScorePayload(req, res, next) {
  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return res.status(400).json({ error: 'Request body must be a JSON object.' });
  }

  const errors = [];

  if (typeof body.playerName !== 'string') {
    errors.push('playerName must be a string.');
  } else {
    const trimmed = body.playerName.trim();
    if (trimmed.length < 1 || trimmed.length > 24) {
      errors.push('playerName must be between 1 and 24 characters.');
    } else {
      body.playerName = trimmed;
    }
  }

  if (!isNonNegativeFiniteNumber(body.score)) {
    errors.push('score must be a non-negative finite number.');
  }

  if (!isNonNegativeFiniteNumber(body.survivalTimeSec)) {
    errors.push('survivalTimeSec must be a non-negative finite number.');
  }

  if (!isNonNegativeFiniteNumber(body.kills) || !Number.isInteger(body.kills)) {
    errors.push('kills must be a non-negative integer.');
  }

  if (!isNonNegativeFiniteNumber(body.maxLevel) || !Number.isInteger(body.maxLevel) || body.maxLevel < 1) {
    errors.push('maxLevel must be an integer >= 1.');
  }

  if (body.upgradesPicked === undefined) {
    body.upgradesPicked = [];
  } else if (
    !Array.isArray(body.upgradesPicked) ||
    !body.upgradesPicked.every((item) => typeof item === 'string' && item.trim().length > 0 && item.length <= 60)
  ) {
    errors.push('upgradesPicked must be an array of non-empty strings (max 60 chars each).');
  } else {
    body.upgradesPicked = body.upgradesPicked.map((item) => item.trim());
  }

  const allowedCharacters = ['fox', 'monkey', 'modiji'];
  if (body.characterId !== undefined && !allowedCharacters.includes(body.characterId)) {
    errors.push(`characterId must be one of: ${allowedCharacters.join(', ')}.`);
  }

  if (errors.length > 0) {
    return res.status(400).json({
      error: 'Invalid score payload',
      details: errors,
    });
  }

  req.validatedScore = {
    playerName: body.playerName,
    score: Math.round(body.score),
    survivalTimeSec: Math.round(body.survivalTimeSec * 10) / 10,
    kills: body.kills,
    maxLevel: body.maxLevel,
    upgradesPicked: body.upgradesPicked,
    characterId: body.characterId || 'fox',
  };

  return next();
}
