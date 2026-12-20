# Stage 1 Report — Project Architecture, Backend API & MongoDB Integration

**Project:** MiniBonk 2D: Cartoon Survivor (~Educational Demo~)  
**Stage:** 1 of 3 (Architecture & Backend API)  
**Status:** Complete (10/10 automated API tests passing)

---

## 1. What Was Built
- Clean **client/server separation** (`client/` for React + Vite, `server/` for Node.js + Express + Mongoose).
- **MVC-style Express backend** with dedicated `config/`, `models/`, `controllers/`, `routes/`, `middleware/`, `seed/`, and `store/` folders.
- **Mongoose schemas** for `Upgrade` and `Score` (with indexing on `{ score: -1, createdAt: 1 }` for fast top-10 leaderboard queries).
- **Automatic upgrade seeding** on startup (`seedUpgradesIfEmpty()`): inserts 9 cartoon upgrade cards when the `upgrades` collection is empty.
- **Graceful in-memory fallback mode** (`server/store/memoryStore.js`): if `MONGODB_URI` is missing or unreachable, the server logs a clear `[DB WARNING]` and keeps all endpoints operational instead of crashing on `localhost`. When a valid `MONGODB_URI` is configured in `server/.env`, all reads/writes persist directly to MongoDB.
- **Input validation middleware** (`validateScorePayload`) and **centralized error-handling middleware** (`notFoundHandler` for `404`, `errorHandler` for malformed JSON `400`, Mongoose `ValidationError` `400`, and unexpected `500` errors).
- **Environment templates**: `.env.example` created in both `server/` and `client/`.

---

## 2. Files Created

### Server (`server/`)
| File | Purpose |
| --- | --- |
| `server/package.json` | Dependencies (`express`, `mongoose`, `cors`, `dotenv`) and scripts (`start`, `dev`, `seed`) |
| `server/.env.example` | Environment variable template (`PORT`, `MONGODB_URI`, `CLIENT_ORIGIN`) |
| `server/server.js` | Express entry point, CORS, JSON parser (`16kb` limit), route mounting, DB boot + auto-seed |
| `server/config/db.js` | Mongoose connection helper with graceful fallback mode tracking |
| `server/models/Upgrade.js` | `Upgrade` schema: `{ name, description, statKey, multiplier, rarity, icon }` |
| `server/models/Score.js` | `Score` schema: `{ playerName, score, survivalTimeSec, kills, maxLevel, upgradesPicked, createdAt }` |
| `server/seed/upgradesData.js` | 9 cartoon upgrade card definitions (`Mega Bonk Glove`, `Turbo Trigger`, `Cartoon Spring`, `Zoomie Sneakers`, `Orbiting Hammer`, `Thick Outline Shield`, `Super XP Magnet`, `Boom Shockwave`, `Comedic Crit Hat`) |
| `server/seed/seedUpgrades.js` | Idempotent startup seeding helper |
| `server/seed/runSeed.js` | Standalone CLI seed script (`npm run seed`) |
| `server/store/memoryStore.js` | In-memory fallback store mirroring MongoDB upgrade and top-10 score behavior |
| `server/middleware/validateScore.js` | Validates `playerName` (1–24 chars), non-negative finite stats, integer `kills`/`maxLevel >= 1`, and `upgradesPicked` string array |
| `server/middleware/errorHandler.js` | `404` catch-all and centralized error handler (`400`/`500`) |
| `server/controllers/healthController.js` | `GET /api/health` handler |
| `server/controllers/upgradeController.js` | `GET /api/upgrades` handler |
| `server/controllers/scoreController.js` | `GET /api/scores` (top 10) and `POST /api/scores` (`201`) handlers |
| `server/routes/healthRoutes.js` | Mounts health route |
| `server/routes/upgradeRoutes.js` | Mounts upgrades route |
| `server/routes/scoreRoutes.js` | Mounts scores routes with `validateScorePayload` on `POST` |

### Client Scaffold (`client/`)
| File | Purpose |
| --- | --- |
| `client/package.json` | React 18 + Vite 6 setup |
| `client/.env.example` | Optional `VITE_API_URL` template |
| `client/vite.config.js` | Dev server on port `5173` with `/api` proxy to `http://localhost:5000` |
| `client/index.html` | HTML entry point |
| `client/src/main.jsx` | React root mount |
| `client/src/App.jsx` | Minimal Stage 1 placeholder (replaced with full Canvas game UI in Stage 2) |
| `client/src/index.css` | Base reset styles |

---

## 3. API Endpoints & Test Results

All endpoints were tested against a live Express server instance on `localhost` using Node's built-in `fetch` (covering valid payloads, top-10 sorting cap, invalid inputs, malformed JSON, and unknown routes).

| # | Test Case | Expected | Result | Details |
| --- | --- | --- | --- | --- |
| 1 | `GET /api/health` | `200` | **PASS** | `status=ok, mode=memory-fallback, connected=false` |
| 2 | `GET /api/upgrades` | `200` | **PASS** | `count=9, source=memory-fallback` |
| 3 | `GET /api/scores` (initial) | `200` | **PASS** | `count=0` |
| 4 | `POST /api/scores` (valid) | `201` | **PASS** | Created `mem-score-1`, `score=100` |
| 5 | `GET /api/scores` (12 seeded runs) | `200` | **PASS** | Returns top 10 sorted descending (`highest=1200, lowest=300`) |
| 6 | `POST /api/scores` (blank `playerName`) | `400` | **PASS** | Rejected: `playerName must be between 1 and 24 characters.` |
| 7 | `POST /api/scores` (`playerName` > 24 chars) | `400` | **PASS** | Rejected: `playerName must be between 1 and 24 characters.` |
| 8 | `POST /api/scores` (negative stats / `maxLevel: 0`) | `400` | **PASS** | All 4 validation errors returned in `details` array |
| 9 | `POST /api/scores` (malformed JSON) | `400` | **PASS** | Caught by `errorHandler`: `Invalid JSON payload in request body.` |
| 10 | `GET /api/does-not-exist` | `404` | **PASS** | Caught by `notFoundHandler` |

**Summary:** `10/10 passed`, zero runtime errors.

---

## 4. Issues Encountered & Fixed
- **Initial `npm install` failed inside restricted sandbox (`ENOTFOUND registry.npmjs.org`):** Resolved by re-running dependency installation with network access; all 91 server packages installed cleanly.
- **No code bugs required patching** during Stage 1 API tests.

---

## 5. How to Verify & Explain This Stage Yourself
1. **Run the server locally:**
   ```powershell
   cd server
   copy .env.example .env
   npm start
   ```
   - Without `MONGODB_URI`, you will see a clear warning about in-memory fallback mode and the API will still work.
   - To use real MongoDB, paste your local (`mongodb://127.0.0.1:27017/minibonk`) or Atlas URI into `server/.env` as `MONGODB_URI` and restart—upgrades will auto-seed automatically.
2. **Test endpoints quickly in PowerShell:**
   ```powershell
   Invoke-RestMethod http://localhost:5000/api/health
   Invoke-RestMethod http://localhost:5000/api/upgrades
   Invoke-RestMethod -Method Post -Uri http://localhost:5000/api/scores -ContentType "application/json" -Body '{"playerName":"Alice","score":500,"survivalTimeSec":42,"kills":18,"maxLevel":3,"upgradesPicked":["Mega Bonk Glove"]}'
   Invoke-RestMethod http://localhost:5000/api/scores
   ```
3. **Key talking points for interviews:**
   - **Separation of concerns:** Routes map HTTP verbs to controllers; controllers handle business logic & DB selection; middleware handles validation and error formatting.
   - **Database resilience:** `config/db.js` reports connection state via `isMongoConnected()`, keeping the API safe on fresh machines without credentials while seamlessly using Mongoose when configured.
   - **Input safety:** `validateScorePayload` sanitizes and enforces types, bounds, and integer checks before any document reaches Mongoose.

---

*Ready for **Stage 2**: 2D Cartoon Canvas Game Engine & Frontend Integration.*
