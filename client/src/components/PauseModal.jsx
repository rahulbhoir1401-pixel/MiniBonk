import React from 'react';

export default function PauseModal({ muted, onResume, onToggleMute, onRestart, onMenu }) {
  return (
    <div className="modal-backdrop">
      <div className="cartoon-modal pause-modal" role="dialog" aria-modal="true" aria-labelledby="pause-title">
        <h2 id="pause-title">Game Paused</h2>
        <p className="modal-sub">Catch your breath, Bonker!</p>
        <div className="modal-actions-col">
          <button type="button" className="btn btn-primary" onClick={onResume}>
            ▶ Resume
          </button>
          <button type="button" className="btn btn-secondary" onClick={onToggleMute}>
            {muted ? '🔇 Unmute Audio' : '🔊 Mute Audio'}
          </button>
          <button type="button" className="btn btn-warning" onClick={onRestart}>
            ↻ Restart Run
          </button>
          <button type="button" className="btn btn-outline" onClick={onMenu}>
            ⌂ Main Menu
          </button>
        </div>
      </div>
    </div>
  );
}
