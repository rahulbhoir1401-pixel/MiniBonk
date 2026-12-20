# Stage 2 Report — 2D Cartoon Canvas Game Engine & Frontend Integration

**Project:** MiniBonk 2D: Cartoon Survivor (~Educational Demo~)  
**Stage:** 2 of 3 (Canvas Game Engine, Cartoon Animations & React/API Integration)  
**Status:** Complete (`vite build` passing in 606ms, API contract test passing)

---

## 1. What Was Built
- **Modular 60fps Canvas Game Engine (`client/src/game/`):**
  - `constants.js`: Shared cartoon palette, arena dimensions, player/enemy stats, `TIMING.maxDt = 0.05`, and local fallback upgrades matching the MongoDB schema.
  - `entities.js`: Clean factory functions for the player, 4 enemy archetypes (`Chaser Blob`, `Speedy Imp`, `Tank Brute`, `King Bonk Slime` mini-boss), projectiles, XP gems, shockwave rings, particles, and floating damage text.
  - `renderer.js`: Procedural cel-shaded HTML5 Canvas API drawing (thick dark outlines, shadows, specular highlights, dynamic facial emotions, swinging feet, fluttering cape, blaster recoil + muzzle flash, orbiting cartoon hammers, mini HP bars, shockwave rings).
  - `engine.js`: Isolated simulation loop with delta-time clamping (`<= 0.05s`), clean `cancelAnimationFrame` & listener teardown, auto-targeting weapons, wave scaling every 30s, Mini-Boss every 60s, knockback with damping, enemy-enemy separation, XP magnet pull, and throttled HUD snapshots (~12.5 Hz).
  - `audio.js`: Procedural Web Audio API SFX (`zap`, `bonk`, `hurt`, `dash`, `pickup`, `shockwave`, `level up`, `game over`) with lazy `AudioContext` initialization on first user gesture.
- **API Client (`client/src/api/client.js`):** Connects to Stage 1's REST endpoints via Vite proxy (`/api`) or `VITE_API_URL`, matching exact backend field names.
- **Cartoon React UI Screens (`client/src/components/` + `App.jsx`):**
  - Start Menu with live animated `CharacterPreview` canvas, player name input (1–24 chars), API status badge, mute toggle, and Leaderboard button.
  - Live HUD Overlay (HP bar, XP bar, Level, Timer, Wave, Kills, Score, Boss HP bar, Dash cooldown meter, active weapon chips, Pause & Mute buttons).
  - 3-Card Level-Up Modal (fetched from `GET /api/upgrades`, with rarity colors and safe fallback banner if backend is unreachable).
  - Pause Overlay (`P` / `Esc`), Game Over Modal (duplicate-submission guard on `POST /api/scores`), and Top-10 Global Leaderboard Modal (`GET /api/scores`).

---

## 2. Files Created / Modified

| File | Purpose |
| --- | --- |
| `client/src/game/constants.js` | Tuning constants, palette, `ENEMY_TYPES`, `TIMING.maxDt`, `FALLBACK_UPGRADES` |
| `client/src/game/audio.js` | Lazy-unlocked procedural Web Audio API sound engine |
| `client/src/game/entities.js` | Player, enemy, projectile, XP gem, particle, shockwave, and text factories |
| `client/src/game/renderer.js` | Procedural cartoon Canvas renderer with thick outlines & expressions |
| `client/src/game/engine.js` | Isolated 60fps simulation loop, collisions, knockback, waves, HUD snapshot emitter |
| `client/src/api/client.js` | Fetch wrapper matching Stage 1 API contract |
| `client/src/components/CharacterPreview.jsx` | Live animated hero preview canvas on Start Menu |
| `client/src/components/HudOverlay.jsx` | Throttled HUD overlay with Boss bar & Dash cooldown |
| `client/src/components/LevelUpModal.jsx` | 3 random upgrade cards modal |
| `client/src/components/PauseModal.jsx` | Pause menu modal |
| `client/src/components/GameOverModal.jsx` | Run summary, score submission with duplicate guard, Play Again |
| `client/src/components/LeaderboardModal.jsx` | Top-10 leaderboard table with loading/error states |
| `client/src/App.jsx` | Wires engine ref, API calls, and UI modals cleanly |
| `client/src/index.css` | Cartoon UI theme (thick ink outlines, crisp drop shadows, responsive layout) |

---

## 3. Verification of Extra Requirements

1. **Delta-time clamping & clean loop teardown:**
   - `engine.js` clamps `dt = Math.min(Math.max(rawDt, 0), 0.05)` inside `requestAnimationFrame`.
   - `stop()` calls `cancelAnimationFrame(this.rafId)`; `unmount()` removes `resize`, `keydown`, and `keyup` listeners; `startNewRun()` calls `stop()` and `resetState()` so Play Again resets all arrays, timers, IDs, and wave counters cleanly.
2. **60fps loop separated from React state:**
   - `engineRef` holds the `MiniBonkEngine` instance. High-frequency arrays (`enemies`, `projectiles`, `xpGems`, `particles`, `floatingTexts`, `shockwaves`) never touch React `useState`.
   - Only a lightweight snapshot object is sent via `onHudUpdate` every `0.08s` (~12.5 Hz) or on discrete events (level-up, pause, game over).
3. **Exact backend contract & graceful error handling:**
   - `submitScore()` sends exact Stage 1 fields: `{ playerName, score, survivalTimeSec, kills, maxLevel, upgradesPicked }`.
   - `handleSaveScore()` guards against duplicate submissions (`status === 'saving' || status === 'saved'`) and disables the input + button during/after saving.
   - If `GET /api/upgrades` fails, the app seamlessly uses `FALLBACK_UPGRADES` and displays a clear note inside the Level-Up modal.
4. **Crisp canvas & controls polish:**
   - Scales canvas backing store by `Math.min(window.devicePixelRatio || 1, 2)` and resizes smoothly with `window.addEventListener('resize', ...)`.
   - Calls `e.preventDefault()` on Arrow keys and `Space` during active gameplay to prevent browser scrolling.
   - `sound.unlock()` initializes/resumes `AudioContext` only after the first click or keypress.

---

## 4. Interview-Ready Code Walkthrough Notes (for CodeZero & Evaluation)

- **Collision Math (`engine.js` — `updateProjectiles`, `updateEnemies`, `updateWeapons`):**
  - Uses **circle-circle squared-distance collision**: `dx * dx + dy * dy <= (r1 + r2) * (r1 + r2)`. Comparing squared distances avoids an expensive `Math.sqrt()` call for every projectile–enemy pair per frame.
  - **Enemy separation** gently pushes overlapping enemies apart (`overlap = (minDist - d) * 0.35`) so swarms stay visually distinct instead of collapsing into a single dot.
- **Knockback & Hit Feel (`engine.js` — `damageEnemy`, `updateEnemies`):**
  - Impact adds impulse to separate knockback velocity fields (`e.kbVx`, `e.kbVy`), scaled by `(1 - e.knockbackResist)`. Heavy `Tank Brute` (`0.55`) and `King Bonk Slime` (`0.82`) resist knockback, while `Speedy Imp` (`-0.15`) bounces extra far.
  - Every frame, knockback decays smoothly using frame-rate-independent exponential damping: `Math.exp(-8 * dt)`.
  - White `hitFlash` (`0.1s`), squash-and-stretch (`squashX: 1.28, squashY: 0.72` lerping back to `1, 1`), floating text (`BONK!`, `CRIT!`), and subtle screen shake deliver juicy feedback.
- **Cartoon Emotion State Machine (`engine.js` — `updatePlayer`, `renderer.js` — `drawPlayerFace`):**
  - `happy`: idle with cheerful smile & eye glints.
  - `focused`: moving or enemies present (determined eyebrows + smirk).
  - `hurt`: on contact damage (`emotionTimer = 0.65s`, wide panicked eyes, sweat drop, red tint, white flash).
  - `excited`: on level-up / upgrade pick (`emotionTimer = 1.0–1.2s`, starry arched eyes + big grin).
- **Animation Details (`renderer.js`):**
  - Walk bob uses `Math.abs(Math.sin(p.walkCycle)) * -5`; swinging feet oscillate via `Math.sin(p.walkCycle)`.
  - Blaster rotates toward the nearest enemy with recoil offset (`p.recoil * 7`) and star-shaped muzzle flash (`p.muzzleFlash`).
  - Dust puffs spawn periodically beneath moving feet.

---

## 5. Build & Test Results
- `npm --prefix client run build` → **PASS** (`39 modules transformed`, built in `606ms`, zero errors/warnings).
- `node test-stage2-contract.mjs` → **PASS**:
  - Verified entity factories, `TIMING.maxDt === 0.05`, and `FALLBACK_UPGRADES`.
  - Verified live Stage 1 Express API contract: `GET /api/upgrades` (9 cards), `POST /api/scores` (`201`), and `GET /api/scores` (top score matches newly posted run).

### Issues Encountered & Fixed
- **Sandboxed `npm install` fast-fail:** Used `--fetch-retries=0 --fetch-timeout=5000` to fail immediately on blocked network, then installed 66 client packages cleanly with network access.
- **No runtime or build bugs** encountered in Stage 2 code.

---

## 6. How to Run & Verify Locally
1. Start the backend API (Terminal 1):
   ```powershell
   cd server
   npm start
   ```
2. Start the Vite React frontend (Terminal 2):
   ```powershell
   cd client
   npm run dev
   ```
3. Open `http://localhost:5173` in your browser:
   - Watch the animated hero preview on the Start Menu and confirm the `API Connected` pill.
   - Click **Play Now**, test `WASD`/Arrows, `Space` Dash, auto-bonk shooting, XP gem magnet, Level-Up 3-card picker, `P`/`Esc` Pause, Mute/Unmute, Game Over score submission, Leaderboard, and **Play Again**.

---

*Ready for **Stage 3**: End-to-End Testing, Screenshots, README & Submission Polish.*
