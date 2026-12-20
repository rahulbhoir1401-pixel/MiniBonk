# Stage 3 Report — End-to-End Testing, Screenshots, README & Submission Polish

**Project:** MiniBonk 2D: Cartoon Survivor (~Educational Demo~)  
**Stage:** 3 of 3 (Final Verification & Submission Polish)  
**Status:** Complete

---

## 1. Final Submission Checklist

| Check | Status | Notes |
| --- | --- | --- |
| `npm --prefix client run build` | **PASS** | `39 modules transformed`, built in `567ms`, zero errors/warnings |
| `GET /api/health` | **PASS** | `200 OK` (`status=ok`, reports DB mode & connection flag) |
| `GET /api/upgrades` | **PASS** | `200 OK` (returns 9 seeded cartoon upgrade cards) |
| `GET /api/scores` | **PASS** | `200 OK` (returns top 10 sorted by `score` descending) |
| `POST /api/scores` (valid) | **PASS** | `201 Created` |
| `POST /api/scores` (invalid name / stats / malformed JSON) | **PASS** | `400 Bad Request` with clear `details` array |
| Unknown API route | **PASS** | `404 Not Found` via `notFoundHandler` |
| `.gitignore` excludes `.env`, `node_modules`, `dist` | **PASS** | Created at repo root |
| `.env.example` in `server/` and `client/` | **PASS** | Placeholder values only — no hardcoded secrets |
| `screenshots/` assets & `architecture.svg` | **PASS** | `architecture.svg`, `gameplay.png`, `levelup.png`, `leaderboard.png` embedded via relative paths |
| Complete 9-section `README.md` + Limitations | **PASS** | Verified against `server/package.json`, `client/package.json`, and `client/vite.config.js` |

---

## 2. Exact `localhost` Run Commands

**Terminal 1 — Backend API (`http://localhost:5000`):**
```powershell
cd server
copy .env.example .env
npm start
```

**Terminal 2 — Frontend Client (`http://localhost:5173`):**
```powershell
cd client
npm run dev
```

*(Optional)* For real MongoDB persistence, set `MONGODB_URI` in `server/.env` and restart — upgrades auto-seed automatically on startup (or run `npm run seed` inside `server/`).

---

## 3. Quick Interview Cheat-Sheet

### A. Why isolate the Canvas game loop from React state?
- High-frequency simulation updates run at **60fps** inside `MiniBonkEngine` (`client/src/game/engine.js`), stored in a `useRef`.
- React re-renders only on **throttled HUD snapshots** (~12.5 Hz) and discrete events (level-up, pause, game over), keeping frame pacing smooth and avoiding wasted virtual DOM diffing.
- **Tab-switch safety:** `dt = Math.min(Math.max(rawDt, 0), 0.05)` prevents teleporting enemies or instant death when returning to a backgrounded tab.
- **Clean teardown:** `cancelAnimationFrame` + removing `resize`/`keydown`/`keyup` listeners on unmount and full `resetState()` on **Play Again** prevent doubled game speed or memory leaks.

### B. Collision & Knockback Math
- **Circle-circle collision** compares squared distances: `dx * dx + dy * dy <= (r1 + r2) * (r1 + r2)` to avoid expensive `Math.sqrt()` calls per projectile-enemy check.
- **Knockback** adds impulse to `e.kbVx`/`e.kbVy`, scaled by `(1 - e.knockbackResist)` (Brutes & Bosses resist more; Imps bounce farther), and decays smoothly each frame with exponential damping: `Math.exp(-8 * dt)`.
- **Enemy separation** gently pushes overlapping enemies apart so crowds remain readable.
- **Game feel:** White `hitFlash`, squash-and-stretch (`squashX`/`squashY` lerping to `1, 1`), screen shake, particle bursts, and floating `BONK!`/`CRIT!` text.

### C. MERN Data Flow
1. On load, `App.jsx` calls `GET /api/health` and `GET /api/upgrades` (via Vite's `/api` proxy or `VITE_API_URL`) and caches upgrade cards in a ref (with safe local fallback if offline).
2. On **Level Up**, the simulation pauses and presents 3 random cards from that pool.
3. On **Game Over**, the player submits `{ playerName, score, survivalTimeSec, kills, maxLevel, upgradesPicked }` to `POST /api/scores`. The UI guards against duplicate clicks (`saving`/`saved`), and the backend runs `validateScorePayload` before saving to MongoDB (or `memoryStore.js` fallback).
4. **Leaderboard** fetches the top 10 runs sorted by `{ score: -1, createdAt: 1 }` from `GET /api/scores`.

---

## 4. Before Submitting
- Review Section 8 & Section 9 of `README.md` and personalize the **CodeZero / Code0** table notes with your actual session observations.
- Optionally capture live browser screenshots of your own high-score run if you'd like to swap the generated mockup PNGs in `screenshots/`.
- Verify `git status` shows no `.env`, `node_modules/`, or `dist/` files staged before pushing to GitHub.
