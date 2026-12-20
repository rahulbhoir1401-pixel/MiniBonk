# MiniBonk 2D: Cartoon Survivor *(~Educational Demo~)*

A fast-paced, punchy **MERN stack** (`MongoDB`, `Express.js`, `React.js`, `Node.js`) **2D top-down cartoon auto-shooter / survivor-like arena game** inspired by *Megabonk*'s core loop. Built as a Software Developer Intern Technical Assessment submission for **Frigga Cloud Labs**.

Every character, enemy, projectile, orbiting hammer, shockwave ring, and floating `BONK!` popup is drawn **procedurally on HTML5 `<canvas>`** with thick dark ink outlines, cel-shading, and squash-and-stretch physics — paired with retro Web Audio SFX and custom meme audio clips.

---

## 1. Project Name and Description

**Project Name:** MiniBonk 2D: Cartoon Survivor (`~Educational Demo~`)  
**Goal:** Deliver a polished, zero-error full-stack MERN game showcasing clean Express MVC architecture, Mongoose schema validation, REST API persistence with automatic in-memory fallback, a 60fps Canvas simulation decoupled from React state, selectable multi-part cartoon heroes, and custom audio polish.

---

## 2. Features and Functionality

### 3 Selectable Cartoon Characters
Choose your hero on the Start Menu using live animated preview cards (`CharacterPreview.jsx`):
- **Wizard Fox (`fox`)** — Orange fox with cream-lined pointy ears, wagging white-tipped tail, starry blue wizard hat, flowing robe, and glowing wooden wand shooting **arcane magic orbs/stars** (`+15% Crit`).
- **Banana Monkey (`monkey`)** — Brown monkey with round ears, tan muzzle/belly, bouncing curly tail, rolling cartwheel dash, and arm-whip throw launching **spinning yellow cartoon bananas** (`+18% Speed`).
- **Modiji (`modiji`)** *(Parody / Educational Cartoon Demo)* — Stylized cartoon caricature with white beard & mustache, glasses, saffron/white Nehru jacket kurta, superhero glide dash, and tossing hand emitting comic **speech bubbles** (`"JUMBLA!"`, `"15 LAKH"`, `"FAKE!"`, `"LIE"`) (`+20% HP • Heavy Knockback`).

All 3 heroes share dynamic **facial emotions**: *Happy / Idle*, *Focused* (moving/firing), *Surprised / Hurt* (wide eyes, sweat drop, red tint, white flash), and *Excited* (level-up / power-up).

### 4 Distinct Animated Cartoon Enemies
- **Slime Cube (`slime`)** — Translucent cyan/green rounded cube with inner bubbles, grumpy face, and squash-and-stretch boing hop.
- **Venom Snake (`snake`)** — Segmented sinuous serpent with slithering wave motion and flickering forked tongue.
- **Flying Bat (`bat`)** — Dark indigo bat with flapping wings, glowing yellow eyes, tiny fangs, hover bob, and ground shadow underneath.
- **Skeleton Boss (`skeleton`)** — Towering crowned skeleton spawning every **60 seconds** with chattering jaw, ribcage, wooden club, stomping legs, purple cape/aura, spawn screen shake, and a prominent **Boss HP Bar**. Defeating it drops a burst of **7 bonus XP gems**, confetti particles, and a guaranteed **Golden Power-Up Chest** (`+25 HP`, 10s `+50% DMG & Rapid Fire` buff, and an extra Level-Up upgrade choice).

### Core Auto-Bonk Combat, Audio & Persistence
- **Controls:** `WASD` / Arrow keys to move (`preventDefault()` prevents scrolling), `Space` to **Dash** (brief invulnerability + cooldown bar), `P` / `Esc` to Pause, Mute/Unmute toggle.
- **Auto-Attacking Weapons:** Hero primary projectile (nearest-enemy auto-aim), *Orbiting Cartoon Hammer*, and *Shockwave Ring*.
- **Game Feel:** Circle-circle squared-distance collision, heavy knockback with exponential damping, white hit-flash, floating `BONK!` / `CRIT!` damage numbers, screen shake, particle bursts, and XP gem magnet pull.
- **Leveling & Upgrade Cards:** Leveling up pauses the game and offers **3 random cartoon upgrade cards fetched from MongoDB** (`Mega Bonk Glove`, `Turbo Trigger`, `Cartoon Spring`, `Zoomie Sneakers`, `Orbiting Hammer`, `Thick Outline Shield`, `Super XP Magnet`, `Boom Shockwave`, `Comedic Crit Hat`).
- **Custom Meme Audio + Web Audio SFX:**
  - Damage taken: `/audio/dry-fart.mp3` (with `1.25s` cooldown to prevent spam/overlap).
  - Game Over: `/audio/cat-laugh-meme-1.mp3` (stops any active hurt SFX first).
  - Preloaded `Audio` objects with silent retro synth fallbacks, respecting the **Mute/Unmute** button.
- **Leaderboard Persistence:** Game Over submits `{ playerName, score, survivalTimeSec, kills, maxLevel, upgradesPicked, characterId }` to `POST /api/scores` (with duplicate-submission guard). Top 10 scores load from `GET /api/scores`.

---

## 3. Technologies Used

| Layer | Technology |
| --- | --- |
| **Frontend** | React 18, Vite 6, HTML5 Canvas 2D API, CSS3 |
| **Audio** | Custom MP3 clips (`client/public/audio/`) + procedural Web Audio API |
| **Backend** | Node.js (v18+ / ESM), Express.js 4, CORS, dotenv |
| **Database** | MongoDB (Atlas or local) via Mongoose 8 ODM (+ graceful in-memory fallback) |
| **Tooling** | Node `--watch`, Vite `/api` dev proxy |

---

## 4. Application Architecture

![MiniBonk 2D MERN + Canvas Architecture](./screenshots/architecture.svg)

### Folder Structure
```text
Minibonk/
├── client/                     # React + Vite frontend (port 5173)
│   ├── .env.example            # Optional VITE_API_URL template
│   ├── vite.config.js          # Dev server + /api proxy -> localhost:5000
│   ├── package.json
│   ├── public/audio/           # dry-fart.mp3, cat-laugh-meme-1.mp3
│   └── src/
│       ├── api/client.js       # Fetch wrapper matching backend API contract
│       ├── components/         # CharacterPreview, HudOverlay, LevelUp, Pause, GameOver, Leaderboard
│       ├── game/               # engine.js, renderer.js, entities.js, audio.js, constants.js
│       ├── App.jsx             # Character select, engineRef, API calls, and modals
│       └── index.css           # Cartoon theme (thick ink outlines & responsive layout)
├── server/                     # Node.js + Express + Mongoose API (port 5000)
│   ├── .env.example            # PORT, MONGODB_URI, CLIENT_ORIGIN template
│   ├── package.json
│   ├── server.js               # Entry point, CORS, JSON parser, routes, auto-seed
│   ├── config/db.js            # Mongoose connection + DNS SRV fix + fallback mode tracker
│   ├── models/                 # Upgrade.js, Score.js
│   ├── controllers/            # health, upgrade, score controllers
│   ├── routes/                 # health, upgrade, score routes
│   ├── middleware/             # validateScore.js, errorHandler.js
│   ├── seed/                   # upgradesData.js, seedUpgrades.js, runSeed.js
│   └── store/memoryStore.js    # Graceful in-memory fallback store
├── screenshots/                # gameplay.png, levelup.png, leaderboard.png, architecture.svg
├── docs/                       # STAGE_1_REPORT.md, STAGE_2_REPORT.md, STAGE_3_REPORT.md, CODE0_REPORT.md
├── .gitignore
└── README.md
```

### REST API Endpoints
- `GET /api/health` — Server status and DB mode (`mongodb` or `memory-fallback`).
- `GET /api/upgrades` — Returns the 9 seeded cartoon upgrade cards.
- `GET /api/scores` — Returns Top 10 scores sorted by `score` descending.
- `POST /api/scores` — Validates `playerName` (1–24 chars), non-negative numeric stats (`score`, `survivalTimeSec`, integer `kills`, integer `maxLevel >= 1`), `upgradesPicked` string array, and optional `characterId` (`fox` | `monkey` | `modiji`); returns `201`.

---

## 5. Setup and Installation Instructions

### Prerequisites
- **Node.js** `v18+` (tested on `v24.14.0`) and `npm`
- **MongoDB** (Atlas free tier or local MongoDB) — optional for quick local testing thanks to automatic in-memory fallback mode

### Install Dependencies
```bash
cd server
npm install

cd ../client
npm install
```

### Environment Configuration
Copy the placeholder templates (never commit real `.env` files):

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

`server/.env` variables:
- `PORT=5000`
- `MONGODB_URI=` *(local e.g. `mongodb://127.0.0.1:27017/minibonk` or Atlas `mongodb+srv://...`; leave empty for automatic in-memory fallback)*
- `CLIENT_ORIGIN=http://localhost:5173`

`client/.env` variable:
- `VITE_API_URL=` *(leave empty in dev to use Vite's `/api` proxy → `http://localhost:5000`)*

---

## 6. Instructions to Run the Application on `localhost`

Open **two terminals** from the repository root:

**Terminal 1 — Backend API (`http://localhost:5000`):**
```bash
cd server
npm start
# Or auto-reload on file changes:
npm run dev
```
*(Optional manual seed when using MongoDB: `npm run seed` inside `server/`.)*

**Terminal 2 — Frontend Client (`http://localhost:5173`):**
```bash
cd client
npm run dev
```

Open `http://localhost:5173` in your browser.

### Quick Smoke-Test Checklist
1. Open `http://localhost:5000/api/health` and verify `{"status":"ok", ...}`.
2. On the Start Menu, verify all 3 animated heroes (**Wizard Fox**, **Banana Monkey**, **Modiji**) and the **API Connected** badge appear.
3. Click **Play Now**, test `WASD`/Arrows + `Space` Dash, and verify no page scrolling occurs.
4. Confirm taking damage plays `dry-fart.mp3` (with cooldown), dying plays `cat-laugh-meme-1.mp3`, and Mute/Unmute silences both.
5. Collect XP gems to trigger the **3-card Level-Up Modal**, pause with `P`/`Esc`, save a score on Game Over, check **Leaderboard**, and click **Play Again**.

### Troubleshooting
- **`EADDRINUSE` on port `5000` or `5173`:** Stop the old process using that port or update `PORT` in `server/.env`.
- **`querySrv ECONNREFUSED` with MongoDB Atlas on Windows:** Already handled automatically in `server/config/db.js` via `dns.setServers(['8.8.8.8', '1.1.1.1'])` for `mongodb+srv://` URIs.
- **`bad auth` connecting to Atlas:** Verify the database user/password in Atlas **Database Access** matches `server/.env` without `< >` brackets.
- **No sound on first load:** Click **Play Now** or press a key first to unlock browser audio autoplay.

---

## 7. Screenshots & Demo

### Active Cartoon Arena Gameplay
![MiniBonk 2D Gameplay](./screenshots/gameplay.png)

### Level-Up 3-Card Upgrade Picker
![MiniBonk 2D Level-Up Upgrade Modal](./screenshots/levelup.png)

### Global Top-10 Leaderboard
![MiniBonk 2D Global Leaderboard](./screenshots/leaderboard.png)

### Gameplay Demo Video


https://github.com/user-attachments/assets/88715a59-5a58-45e5-b327-22dc7dad244f




---

## 8. AI Development Experience (CodeZero / Code0)

I used the [**CodeZero (Code0) VS Code Extension**](https://marketplace.visualstudio.com/items?itemName=frigga.code0) (`frigga.code0`, connected via OpenRouter free tier) as an AI code-review and verification assistant on this repository (`C:\Users\Asus\Downloads\Antigravity\Minibonk`). Initially, no workspace folder was indexed in the CodeZero session, so after providing the local repo path it read both `client/` and `server/` to trace data flow, check custom audio asset paths, audit `.gitignore`/`.env.example` hygiene, and flag missing README sections. Every finding was independently checked locally in the browser and against the running API.

For the full session write-up and 14-point API smoke-test checklist, see **[`docs/CODE0_REPORT.md`](./docs/CODE0_REPORT.md)**.

---

## 9. Specific Tasks Using Code0

| Task | How Code0 Helped | What I Independently Verified | Final Outcome |
| --- | --- | --- | --- |
| **1. End-to-End Score Submission Flow & Field-Name Consistency Trace** | Cross-checked every layer of `POST /api/scores` from `client/src/game/engine.js:808` (`buildSummary()`) → `client/src/App.jsx:175` (`handleSaveScore`) → `client/src/api/client.js:43` (`submitScore`) → `server/middleware/validateScore.js` → `server/models/Score.js` → `memoryStore.js` → `LeaderboardModal`. | Confirmed `playerName`, `score`, `survivalTimeSec`, `kills`, `maxLevel`, `upgradesPicked`, and `characterId` match across frontend, API client, validation middleware, MongoDB schema, in-memory fallback, and leaderboard display. | Zero mismatched field names found end-to-end. |
| **2. Audio & Custom Meme Asset Verification** | Located and read `client/src/game/audio.js`, checked how `sound.(unlock \| setMuted \| playHurt \| playGameOver)` connects to `engine.js` and `App.jsx`, and confirmed both `dry-fart.mp3` and `cat-laugh-meme-1.mp3` exist in `client/public/audio/` (served by Vite at `/audio/...`). | Tested locally in the browser — confirmed `dry-fart.mp3` plays on damage with cooldown, `cat-laugh-meme-1.mp3` plays on Game Over, and the Mute/Unmute toggle works without console errors. | Custom meme audio assets verified at the right Vite public paths and wired cleanly to game events. |
| **3. Repository Hygiene, Environment Keys & Security Audit** | Audited `server/.env.example`, `client/.env.example`, `.gitignore`, `server.js`, `config/db.js`, and `client/src/api/client.js` for missing env keys, hardcoded credentials, or unignored files. | Confirmed every env var (`PORT`, `MONGODB_URI`, `CLIENT_ORIGIN`, `VITE_API_URL`) is documented with placeholder templates only (no real secrets committed) and that `node_modules/`, `.env`, `server/.env`, `client/.env`, and `dist/` are excluded in `.gitignore`. | Clean repository ready for a public GitHub push. |
| **4. README Completeness Audit & 14-Point API Smoke-Test Checklist** | Audited `README.md` against all 9 required Frigga Cloud assessment sections (flagging placeholders left in Sections 8 & 9) and produced a 14-point API smoke-test checklist covering health, valid/invalid `POST /api/scores` payloads, malformed JSON, `404` routes, CORS preflight, top-10 sorting, and `memory-fallback` mode. | Verified local endpoints return expected status codes (`200`, `201`, `400`, `404`) and confirmed the server runs cleanly in `memory-fallback` mode without crashing when `MONGODB_URI` is omitted. | Completed all 9 required README sections with zero placeholders remaining. |

---

## Known Limitations & Future Improvements

- **Known Limitations:**
  - When `MONGODB_URI` is not configured, the in-memory fallback store resets when the server restarts.
  - No rate-limiting or user authentication on `POST /api/scores` yet — scores are submitted directly from the client.
  - Controls are currently tailored for desktop keyboards (`WASD`/Arrows + `Space`) without mobile touch joysticks.
- **Future Improvements:**
  - Add `express-rate-limit` and optional signed run tokens to protect the public leaderboard endpoint.
  - Add mobile virtual joystick controls and responsive touch buttons.
    
  - Add weapon evolution synergies and additional enemy/boss archetypes.
  - Add automated Playwright end-to-end tests in CI.

---

*Built for the **Frigga Cloud Labs** Software Developer Intern Technical Assessment.*
