import React from 'react';

export default function LeaderboardModal({ scoresState, onRefresh, onClose }) {
  return (
    <div className="modal-backdrop">
      <div className="cartoon-modal leaderboard-modal" role="dialog" aria-modal="true" aria-labelledby="lb-title">
        <div className="modal-badge">TOP 10 BONKERS</div>
        <h2 id="lb-title">Global Leaderboard</h2>

        {scoresState.source && (
          <p className="source-tag">
            Source: {scoresState.source === 'mongodb' ? 'MongoDB Atlas / Local' : 'In-Memory Fallback Mode'}
          </p>
        )}

        {scoresState.loading && <p className="status-msg">Loading top scores...</p>}

        {scoresState.error && (
          <p className="status-msg error">
            {scoresState.error} — Make sure the backend server is running on port 5000.
          </p>
        )}

        {!scoresState.loading && !scoresState.error && scoresState.items.length === 0 && (
          <p className="status-msg">No scores yet. Be the first legend on the board!</p>
        )}

        {!scoresState.loading && !scoresState.error && scoresState.items.length > 0 && (
          <div className="table-scroll">
            <table className="lb-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Player</th>
                  <th>Score</th>
                  <th>Kills</th>
                  <th>Lvl</th>
                  <th>Time</th>
                </tr>
              </thead>
              <tbody>
                {scoresState.items.map((row, idx) => (
                  <tr key={row._id || `${row.playerName}-${idx}`}>
                    <td>{idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : idx + 1}</td>
                    <td className="lb-name">{row.playerName}</td>
                    <td className="lb-score">{row.score}</td>
                    <td>{row.kills}</td>
                    <td>{row.maxLevel}</td>
                    <td>{Number(row.survivalTimeSec).toFixed(1)}s</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="modal-actions-row">
          <button type="button" className="btn btn-secondary" onClick={onRefresh} disabled={scoresState.loading}>
            ↻ Refresh
          </button>
          <button type="button" className="btn btn-primary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
