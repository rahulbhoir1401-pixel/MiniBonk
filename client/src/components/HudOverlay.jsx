import React from 'react';

function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export default function HudOverlay({ hud, muted, onToggleMute, onTogglePause }) {
  if (!hud) return null;

  const hpPct = Math.max(0, Math.min(100, (hud.hp / hud.maxHp) * 100));
  const xpPct = Math.max(0, Math.min(100, (hud.xp / hud.xpToNext) * 100));
  const dashReady = hud.dashCooldownRatio <= 0.01;
  const dashFillPct = Math.round((1 - Math.max(0, Math.min(1, hud.dashCooldownRatio))) * 100);

  return (
    <div className="hud-layer" aria-live="off">
      <div className="hud-top">
        <div className="hud-cluster">
          <div className="hud-bar-group">
            <div className="bar-label">
              <span>❤️ HP</span>
              <span>
                {hud.hp}/{hud.maxHp}
              </span>
            </div>
            <div className="cartoon-bar hp-bar">
              <div className="cartoon-bar-fill hp-fill" style={{ width: `${hpPct}%` }} />
            </div>
          </div>

          <div className="hud-bar-group">
            <div className="bar-label">
              <span>⭐ LVL {hud.level}</span>
              <span>
                {hud.xp}/{hud.xpToNext} XP
              </span>
            </div>
            <div className="cartoon-bar xp-bar">
              <div className="cartoon-bar-fill xp-fill" style={{ width: `${xpPct}%` }} />
            </div>
          </div>
        </div>

        <div className="hud-center-pills">
          <div className="hud-pill">⏱ {formatTime(hud.survivalTimeSec)}</div>
          <div className="hud-pill wave-pill">🌊 Wave {hud.wave}</div>
          {hud.buffTimer > 0 && (
            <div className="hud-pill buff-pill">🔥 SUPER {hud.buffTimer.toFixed(1)}s</div>
          )}
        </div>

        <div className="hud-cluster hud-right">
          <div className="hud-pill score-pill">🏆 {hud.score}</div>
          <div className="hud-pill kills-pill">💥 {hud.kills}</div>
          <button
            type="button"
            className="hud-icon-btn"
            onClick={onToggleMute}
            title={muted ? 'Unmute SFX' : 'Mute SFX'}
            aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
          >
            {muted ? '🔇' : '🔊'}
          </button>
          <button
            type="button"
            className="hud-icon-btn"
            onClick={onTogglePause}
            title="Pause (P / Esc)"
            aria-label="Pause game"
          >
            ⏸
          </button>
        </div>
      </div>

      {hud.boss && (
        <div className="boss-bar-wrap">
          <div className="boss-label">
            💀 {hud.boss.name} — {hud.boss.hp}/{hud.boss.maxHp}
          </div>
          <div className="cartoon-bar boss-bar">
            <div
              className="cartoon-bar-fill boss-fill"
              style={{ width: `${Math.max(0, (hud.boss.hp / hud.boss.maxHp) * 100)}%` }}
            />
          </div>
        </div>
      )}

      <div className="hud-bottom">
        <div className={`dash-indicator ${dashReady ? 'ready' : ''}`}>
          <span>{dashReady ? '⚡ DASH READY [SPACE]' : 'DASH RECHARGING'}</span>
          <div className="dash-meter">
            <div className="dash-meter-fill" style={{ width: `${dashFillPct}%` }} />
          </div>
        </div>

        <div className="weapon-chips">
          <span className="weapon-chip">
            ✨ {hud.weaponName || 'Primary Attack'}
          </span>
          {hud.orbitHammers > 0 && <span className="weapon-chip">🔨 ×{hud.orbitHammers}</span>}
          {hud.shockwaveLevel > 0 && <span className="weapon-chip">📡 Lv.{hud.shockwaveLevel}</span>}
        </div>
      </div>
    </div>
  );
}
