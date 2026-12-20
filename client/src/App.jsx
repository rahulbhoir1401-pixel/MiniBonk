import React, { useCallback, useEffect, useRef, useState } from 'react';
import { MiniBonkEngine } from './game/engine.js';
import { CHARACTER_LIST, FALLBACK_UPGRADES } from './game/constants.js';
import { sound } from './game/audio.js';
import { fetchHealth, fetchTopScores, fetchUpgrades, submitScore } from './api/client.js';
import CharacterPreview from './components/CharacterPreview.jsx';
import HudOverlay from './components/HudOverlay.jsx';
import LevelUpModal from './components/LevelUpModal.jsx';
import PauseModal from './components/PauseModal.jsx';
import GameOverModal from './components/GameOverModal.jsx';
import LeaderboardModal from './components/LeaderboardModal.jsx';

function pickRandomCards(pool, count = 3) {
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, Math.min(count, copy.length));
}

export default function App() {
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const upgradesPoolRef = useRef(FALLBACK_UPGRADES);

  const [screen, setScreen] = useState('menu');
  const [selectedCharacterId, setSelectedCharacterId] = useState('fox');
  const [playerName, setPlayerName] = useState('Bonker');
  const [muted, setMuted] = useState(false);
  const [hud, setHud] = useState(null);

  const [apiStatus, setApiStatus] = useState({ checked: false, ok: false, mode: '' });
  const [usingFallbackUpgrades, setUsingFallbackUpgrades] = useState(false);

  const [levelUpState, setLevelUpState] = useState({
    open: false,
    level: 1,
    isBonusChest: false,
    cards: [],
  });

  const [gameOverSummary, setGameOverSummary] = useState(null);
  const [saveState, setSaveState] = useState({ status: 'idle', source: '', message: '' });

  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  const [scoresState, setScoresState] = useState({
    loading: false,
    error: '',
    source: '',
    items: [],
  });

  const loadUpgradesFromApi = useCallback(async () => {
    try {
      const data = await fetchUpgrades();
      if (Array.isArray(data.upgrades) && data.upgrades.length >= 3) {
        upgradesPoolRef.current = data.upgrades;
        setUsingFallbackUpgrades(false);
        return;
      }
      throw new Error('Upgrade list empty');
    } catch {
      upgradesPoolRef.current = FALLBACK_UPGRADES;
      setUsingFallbackUpgrades(true);
    }
  }, []);

  const loadHealthAndUpgrades = useCallback(async () => {
    try {
      const health = await fetchHealth();
      setApiStatus({
        checked: true,
        ok: health.status === 'ok',
        mode: health.database?.mode || 'unknown',
      });
    } catch {
      setApiStatus({ checked: true, ok: false, mode: 'offline' });
    }
    await loadUpgradesFromApi();
  }, [loadUpgradesFromApi]);

  const loadLeaderboard = useCallback(async () => {
    setScoresState((prev) => ({ ...prev, loading: true, error: '' }));
    try {
      const data = await fetchTopScores();
      setScoresState({
        loading: false,
        error: '',
        source: data.source || '',
        items: Array.isArray(data.scores) ? data.scores : [],
      });
    } catch (err) {
      setScoresState({
        loading: false,
        error: err.message || 'Could not reach leaderboard API',
        source: '',
        items: [],
      });
    }
  }, []);

  useEffect(() => {
    loadHealthAndUpgrades();
  }, [loadHealthAndUpgrades]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const engine = new MiniBonkEngine(canvas, {
      onHudUpdate: (snapshot) => setHud(snapshot),
      onLevelUp: (level, isBonusChest = false) => {
        const cards = pickRandomCards(upgradesPoolRef.current, 3);
        setLevelUpState({ open: true, level, isBonusChest, cards });
      },
      onGameOver: (summary) => {
        setGameOverSummary(summary);
        setSaveState({ status: 'idle', source: '', message: '' });
      },
    });

    engine.mount();
    engineRef.current = engine;

    return () => {
      engine.unmount();
      engineRef.current = null;
    };
  }, []);

  const handleStartGame = () => {
    sound.unlock();
    setLevelUpState({ open: false, level: 1, isBonusChest: false, cards: [] });
    setGameOverSummary(null);
    setSaveState({ status: 'idle', source: '', message: '' });
    setLeaderboardOpen(false);
    setScreen('playing');
    engineRef.current?.startNewRun(selectedCharacterId);
  };

  const handleReturnToMenu = () => {
    engineRef.current?.stop();
    setLevelUpState({ open: false, level: 1, isBonusChest: false, cards: [] });
    setGameOverSummary(null);
    setSaveState({ status: 'idle', source: '', message: '' });
    setHud(null);
    setScreen('menu');
  };

  const handleToggleMute = () => {
    sound.unlock();
    const next = !muted;
    sound.setMuted(next);
    setMuted(next);
  };

  const handleTogglePause = () => {
    sound.unlock();
    engineRef.current?.togglePause();
  };

  const handleSelectUpgrade = (card) => {
    sound.unlock();
    setLevelUpState({ open: false, level: 1, isBonusChest: false, cards: [] });
    engineRef.current?.applyUpgrade(card);
  };

  const handleOpenLeaderboard = () => {
    sound.unlock();
    setLeaderboardOpen(true);
    loadLeaderboard();
  };

  const handleSaveScore = async () => {
    if (!gameOverSummary || saveState.status === 'saving' || saveState.status === 'saved') return;
    const trimmed = playerName.trim();
    if (!trimmed) return;

    setSaveState({ status: 'saving', source: '', message: '' });
    try {
      const res = await submitScore({
        playerName: trimmed.slice(0, 24),
        score: gameOverSummary.score,
        survivalTimeSec: gameOverSummary.survivalTimeSec,
        kills: gameOverSummary.kills,
        maxLevel: gameOverSummary.maxLevel,
        upgradesPicked: gameOverSummary.upgradesPicked,
        characterId: gameOverSummary.characterId,
      });
      setSaveState({
        status: 'saved',
        source: res.source || 'mongodb',
        message: 'Saved to leaderboard!',
      });
    } catch (err) {
      setSaveState({
        status: 'error',
        source: '',
        message: err.message || 'Server unreachable',
      });
    }
  };

  return (
    <div className="app-shell">
      <div className="canvas-stage">
        <canvas ref={canvasRef} className="game-canvas" />
      </div>

      {/* Start Menu + Character Selection Screen */}
      {screen === 'menu' && (
        <div className="menu-overlay">
          <div className="menu-card menu-card-wide">
            <div className="menu-pill">MERN • HTML5 Canvas • Web Audio</div>
            <h1 className="game-title">
              MiniBonk <span>2D</span>
            </h1>
            <p className="game-subtitle">Pick your cartoon hero & survive the bonk swarm!</p>

            <div className="char-select-grid" role="radiogroup" aria-label="Choose your hero">
              {CHARACTER_LIST.map((char) => {
                const active = selectedCharacterId === char.id;
                return (
                  <button
                    key={char.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    className={`char-card ${active ? 'selected' : ''}`}
                    style={{ background: char.cardBg }}
                    onClick={() => {
                      sound.unlock();
                      sound.playPickup();
                      setSelectedCharacterId(char.id);
                    }}
                  >
                    {active && <span className="char-selected-badge">SELECTED</span>}
                    <CharacterPreview characterId={char.id} size={96} />
                    <strong className="char-name">{char.name}</strong>
                    <span className="char-weapon">{char.weapon}</span>
                    <span className="char-quirk">{char.quirk}</span>
                  </button>
                );
              })}
            </div>

            <div className="menu-name-group">
              <label htmlFor="menu-player-name">Your Bonker Name</label>
              <input
                id="menu-player-name"
                type="text"
                maxLength={24}
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="Enter name (1-24 chars)"
              />
            </div>

            <div className="menu-actions">
              <button type="button" className="btn btn-primary btn-lg" onClick={handleStartGame}>
                ▶ Play Now
              </button>
              <button type="button" className="btn btn-secondary btn-lg" onClick={handleOpenLeaderboard}>
                🏆 Leaderboard
              </button>
            </div>

            <div className="controls-hint">
              <span><b>WASD / Arrows</b> Move</span>
              <span><b>Space</b> Dash</span>
              <span><b>P / Esc</b> Pause</span>
              <button type="button" className="mute-inline" onClick={handleToggleMute}>
                {muted ? '🔇 Muted' : '🔊 SFX On'}
              </button>
            </div>

            <div className={`api-badge ${apiStatus.ok ? 'online' : 'offline'}`}>
              {!apiStatus.checked && 'Checking backend API...'}
              {apiStatus.checked && apiStatus.ok && (
                <>
                  ● API Connected ({apiStatus.mode === 'mongodb' ? 'MongoDB' : 'In-Memory Fallback'})
                </>
              )}
              {apiStatus.checked && !apiStatus.ok && '○ API Offline (Local Fallback Active)'}
            </div>
          </div>
        </div>
      )}

      {screen === 'playing' && (
        <HudOverlay
          hud={hud}
          muted={muted}
          onToggleMute={handleToggleMute}
          onTogglePause={handleTogglePause}
        />
      )}

      {screen === 'playing' && levelUpState.open && (
        <LevelUpModal
          level={levelUpState.level}
          isBonusChest={levelUpState.isBonusChest}
          cards={levelUpState.cards}
          usingFallback={usingFallbackUpgrades}
          onSelectUpgrade={handleSelectUpgrade}
        />
      )}

      {screen === 'playing' && hud?.paused && !levelUpState.open && !gameOverSummary && (
        <PauseModal
          muted={muted}
          onResume={handleTogglePause}
          onToggleMute={handleToggleMute}
          onRestart={handleStartGame}
          onMenu={handleReturnToMenu}
        />
      )}

      {screen === 'playing' && gameOverSummary && (
        <GameOverModal
          playerName={playerName}
          onPlayerNameChange={setPlayerName}
          summary={gameOverSummary}
          saveState={saveState}
          onSaveScore={handleSaveScore}
          onPlayAgain={handleStartGame}
          onOpenLeaderboard={handleOpenLeaderboard}
          onMenu={handleReturnToMenu}
        />
      )}

      {leaderboardOpen && (
        <LeaderboardModal
          scoresState={scoresState}
          onRefresh={loadLeaderboard}
          onClose={() => setLeaderboardOpen(false)}
        />
      )}
    </div>
  );
}
