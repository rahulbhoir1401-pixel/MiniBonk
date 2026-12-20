import React from 'react';

export default function GameOverModal({
  playerName,
  onPlayerNameChange,
  summary,
  saveState,
  onSaveScore,
  onPlayAgain,
  onOpenLeaderboard,
  onMenu,
}) {
  if (!summary) return null;

  const isSaving = saveState.status === 'saving';
  const isSaved = saveState.status === 'saved';

  return (
    <div className="modal-backdrop">
      <div className="cartoon-modal gameover-modal" role="dialog" aria-modal="true" aria-labelledby="gameover-title">
        <div className="modal-badge badge-danger">BONKED OUT!</div>
        <h2 id="gameover-title">Run Complete</h2>

        <div className="summary-grid">
          <div className="summary-box">
            <span className="summary-label">Score</span>
            <span className="summary-value">{summary.score}</span>
          </div>
          <div className="summary-box">
            <span className="summary-label">Survived</span>
            <span className="summary-value">{summary.survivalTimeSec.toFixed(1)}s</span>
          </div>
          <div className="summary-box">
            <span className="summary-label">Kills</span>
            <span className="summary-value">{summary.kills}</span>
          </div>
          <div className="summary-box">
            <span className="summary-label">Max Level</span>
            <span className="summary-value">{summary.maxLevel}</span>
          </div>
        </div>

        <div className="save-score-panel">
          <label htmlFor="gameover-name">Player Name (1–24 chars)</label>
          <div className="save-row">
            <input
              id="gameover-name"
              type="text"
              maxLength={24}
              value={playerName}
              disabled={isSaving || isSaved}
              onChange={(e) => onPlayerNameChange(e.target.value)}
              placeholder="Bonker"
            />
            <button
              type="button"
              className="btn btn-primary"
              disabled={isSaving || isSaved || !playerName.trim()}
              onClick={onSaveScore}
            >
              {isSaving ? 'Saving...' : isSaved ? '✓ Saved!' : 'Save Score'}
            </button>
          </div>

          {saveState.status === 'saved' && (
            <p className="status-msg success">
              Score saved! ({saveState.source === 'mongodb' ? 'MongoDB' : 'In-memory fallback'})
            </p>
          )}
          {saveState.status === 'error' && (
            <p className="status-msg error">Could not save score: {saveState.message}</p>
          )}
        </div>

        <div className="modal-actions-row">
          <button type="button" className="btn btn-success" onClick={onPlayAgain}>
            ⚡ Play Again
          </button>
          <button type="button" className="btn btn-secondary" onClick={onOpenLeaderboard}>
            🏆 Leaderboard
          </button>
          <button type="button" className="btn btn-outline" onClick={onMenu}>
            ⌂ Menu
          </button>
        </div>
      </div>
    </div>
  );
}
