import { getDbMode, isMongoConnected } from '../config/db.js';

export function getHealth(_req, res) {
  const connected = isMongoConnected();
  const mode = getDbMode();

  res.status(200).json({
    status: 'ok',
    service: 'minibonk-api',
    timestamp: new Date().toISOString(),
    database: {
      mode,
      connected,
    },
  });
}
