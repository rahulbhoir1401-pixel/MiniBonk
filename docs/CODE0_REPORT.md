# CodeZero (Code0) Usage Report — MegaBonk 2D: Cartoon Survivor

**Tool Used:** [CodeZero AI IDE (`frigga.code0`)](https://marketplace.visualstudio.com/items?itemName=frigga.code0) VS Code Extension (connected via OpenRouter free tier)  
**Repository Inspected:** `C:\Users\Asus\Downloads\Antigravity\Minibonk`  
**Assessment:** Frigga Cloud Labs — Software Developer Intern Technical Assessment

---

## Session Context Note

Initially, no workspace folder was indexed in the CodeZero session, so CodeZero asked for the local repository path before reading any files. Once provided with `C:\Users\Asus\Downloads\Antigravity\Minibonk`, it inspected both `client/` and `server/` and assisted with verification, tracing, hygiene auditing, and README review.

---

## Detailed Breakdown of the 4 Documented Code0 Tasks

### 1. End-to-End Score Submission Flow & Field-Name Consistency Trace
- **How Code0 Helped:** Cross-checked every layer of `POST /api/scores` from `client/src/game/engine.js:808` (`buildSummary()`) → `client/src/App.jsx:175` (`handleSaveScore`) → `client/src/api/client.js:43` (`submitScore`) → `server/middleware/validateScore.js` → `server/models/Score.js` → `server/store/memoryStore.js` → `LeaderboardModal.jsx`.
- **What I Independently Verified:** Confirmed `playerName`, `score`, `survivalTimeSec`, `kills`, `maxLevel`, `upgradesPicked`, and `characterId` match across the frontend engine, API client, validation middleware, MongoDB schema, in-memory fallback store, and leaderboard display.
- **Final Outcome:** Zero mismatched field names found end-to-end.

### 2. Audio & Custom Meme Asset Verification
- **How Code0 Helped:** Located and read `client/src/game/audio.js`, checked how `sound.(unlock | setMuted | playHurt | playGameOver)` connects to `engine.js` and `App.jsx`, and confirmed both `dry-fart.mp3` and `cat-laugh-meme-1.mp3` exist in `client/public/audio/` (served by Vite at `/audio/...`).
- **What I Independently Verified:** Tested locally in the browser — confirmed `dry-fart.mp3` plays on damage with cooldown (`1.25s`), `cat-laugh-meme-1.mp3` plays on Game Over (stopping any active hurt sound first), and the Mute/Unmute toggle works with zero console errors.
- **Final Outcome:** Custom meme audio assets verified at the exact Vite public paths and wired cleanly to game events.

### 3. Repository Hygiene, Environment Keys & Security Audit
- **How Code0 Helped:** Audited `server/.env.example`, `client/.env.example`, `.gitignore`, `server/server.js`, `server/config/db.js`, and `client/src/api/client.js` for missing env keys, hardcoded credentials, or unignored files.
- **What I Independently Verified:** Confirmed every env var (`PORT`, `MONGODB_URI`, `CLIENT_ORIGIN`, `VITE_API_URL`) is documented with placeholder templates only (no real secrets committed) and that `node_modules/`, `.env`, `server/.env`, `client/.env`, and `dist/` are excluded in `.gitignore`.
- **Final Outcome:** Clean repository ready for a public GitHub push.

### 4. README Completeness Audit & 14-Point API Smoke-Test Checklist
- **How Code0 Helped:** Audited `README.md` against all 9 required Frigga Cloud assessment sections (flagging placeholders left in Sections 8 & 9) and produced a 14-point API smoke-test checklist covering valid/invalid payloads, CORS preflight, sorting, and fallback mode.
- **What I Independently Verified:** Verified local endpoints return expected status codes (`200`, `201`, `400`, `404`) and confirmed the server runs cleanly in `memory-fallback` mode without crashing when `MONGODB_URI` is omitted.
- **Final Outcome:** Completed all 9 required README sections with zero placeholders remaining.

---

## 14-Point API Smoke-Test Checklist

| # | Test Case | Endpoint / Action | Expected Status / Result |
| --- | --- | --- | --- |
| 1 | Server & DB health check | `GET /api/health` | `200 OK` (`status: "ok"`, DB `mode` & `connected`) |
| 2 | Fetch seeded upgrades | `GET /api/upgrades` | `200 OK` (returns 9 cartoon upgrade cards) |
| 3 | Fetch initial leaderboard | `GET /api/scores` | `200 OK` (array of up to 10 scores) |
| 4 | Submit valid score run | `POST /api/scores` (valid JSON + `characterId`) | `201 Created` (persists to MongoDB or memory) |
| 5 | Top-10 descending sort | `GET /api/scores` (after 10+ submissions) | `200 OK` (max 10 items, highest `score` first) |
| 6 | Reject blank `playerName` | `POST /api/scores` (`playerName: "   "`) | `400 Bad Request` |
| 7 | Reject overlong `playerName` | `POST /api/scores` (`playerName` > 24 chars) | `400 Bad Request` |
| 8 | Reject negative `score` | `POST /api/scores` (`score: -50`) | `400 Bad Request` |
| 9 | Reject negative `survivalTimeSec` | `POST /api/scores` (`survivalTimeSec: -1`) | `400 Bad Request` |
| 10 | Reject non-integer `kills` | `POST /api/scores` (`kills: 2.5`) | `400 Bad Request` |
| 11 | Reject invalid `maxLevel` | `POST /api/scores` (`maxLevel: 0`) | `400 Bad Request` |
| 12 | Reject invalid `characterId` | `POST /api/scores` (`characterId: "dragon"`) | `400 Bad Request` |
| 13 | Reject malformed JSON | `POST /api/scores` (`{not-valid-json`) | `400 Bad Request` |
| 14 | Unknown route & CORS preflight | `GET /api/does-not-exist` / `OPTIONS /api/scores` | `404 Not Found` / CORS headers match `CLIENT_ORIGIN` |
