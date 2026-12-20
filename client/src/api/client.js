const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

async function requestJson(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    const message =
      (data && (Array.isArray(data.details) ? data.details.join(' ') : data.error)) ||
      `Request failed (${res.status})`;
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }

  return data;
}

export function fetchHealth() {
  return requestJson('/api/health');
}

export function fetchUpgrades() {
  return requestJson('/api/upgrades');
}

export function fetchTopScores() {
  return requestJson('/api/scores');
}

export function submitScore(payload) {
  return requestJson('/api/scores', {
    method: 'POST',
    body: JSON.stringify({
      playerName: payload.playerName,
      score: payload.score,
      survivalTimeSec: payload.survivalTimeSec,
      kills: payload.kills,
      maxLevel: payload.maxLevel,
      upgradesPicked: payload.upgradesPicked,
      ...(payload.characterId ? { characterId: payload.characterId } : {}),
    }),
  });
}
