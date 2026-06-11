# SketchQuest AI

AI-powered drawing puzzle game — decode clues, draw answers, and convince the AI judge.

---

## Phase status

| Phase | Status | Focus |
|-------|--------|--------|
| **Phase 1** | **Complete** | Foundation, architecture, basic auth, database, UI shell, services |
| **Phase 2** | **Complete** | Auth (refresh JWT), profiles, avatars, onboarding, settings, password reset |
| **Phase 3** | **Complete** | Core gameplay loop: canvas, levels, hints, timer, mock evaluation |
| **Phase 4** | **Complete** | 4 worlds, 80 levels, unlock progression, world map |
| **Phase 5** | **Complete** | XP, coins, diamonds economy, leveling, reward modals, transaction history |
| **Phase 6** | **Complete** | Hint economy — coin/diamond purchases, letter reveal, score penalties |
| **Phase 7** | **Complete** | Daily challenges, streaks, milestone rewards, retention loop |
| **Phase 8** | **Complete** | Achievement engine, progress tracking, reward claiming |
| **Phase 9** | **Complete** | Friends, friend challenges, activity feed, social dashboard |
| **Phase 10** | **Complete** | Global/friends leaderboards, weekly/monthly, hall of fame |
| **Phase 11** | **Complete** | AI challenge generation, adaptive difficulty, feedback, caching |
| **Phase 12** | **Complete** | CNN drawing recognition, confidence scoring, pass/fail evaluation |
| **Phase 13** | **Complete** | Adaptive difficulty, skill rating, personalized challenges & hints |
| **Phase 14** | **Complete** | Admin panel, analytics engine, user/content management, reports |
| **Phase 15** | **Complete** | Production hardening, Redis cache, security, Docker, CI/CD, monitoring |

---

## Phase 15 — Production Hardening

### Security
- `backend/src/security/` — password hashing (bcrypt 12 rounds), CORS, Helmet headers
- Zod validation on auth, profile, game, and admin routes
- Rate limiting: login (5/min), register (3/min), AI (30/min), admin (60/min)
- Separate `JWT_REFRESH_SECRET` with token rotation
- `authenticate()` + `authorize()` middleware with PLAYER/ADMIN roles

### Caching & Performance
- Redis-backed cache with in-memory fallback (`cacheService.js`)
- TTLs: leaderboards 5m, daily challenges 24h, user stats 10m, analytics 30m
- Database indexes on `GameSession(userId, startedAt)` and `startedAt`
- Paginated economy transactions (`?page=1&pageSize=20`)

### Observability
- Winston structured logging (`backend/src/logger/`)
- Request logging with method, path, status, duration, userId
- Sentry integration (optional via `SENTRY_DSN`)
- Health: `GET /api/health` and `GET /api/health/ready`
- Admin **System Health** page at `/admin/system-health`

### Deployment
- Full `docker-compose.yml` — Postgres, Redis, backend, frontend, AI, recognition
- Dockerfiles for all services
- GitHub Actions CI (lint, test, build)
- DB backup script: `scripts/backup-db.sh` (30-day retention)

### One-command deploy
```bash
docker compose up --build
```

Frontend: http://localhost:3000 · API: http://localhost:5000

---

## Phase 1 — What has been done

### Frontend (`/frontend`)

- React app (Vite), React Router, Tailwind CSS, Axios
- Game-inspired UI (not a SaaS/dashboard look) with Modern Fantasy theme
- **Pages:** Landing, Login, Register, Dashboard, Profile, Settings
- **Layouts:** Public, Auth, Main (with persistent nav + mobile menu)
- **Architecture:** `components/`, `pages/`, `layouts/`, `services/`, `hooks/`, `utils/`, `constants/`, `assets/`
- JWT stored in `localStorage`; protected routes for dashboard, profile, settings
- Loading states, error handling, responsive design (desktop / tablet / mobile)
- ESLint + Prettier configured

### Backend (`/backend`)

- Express API with base path `/api`
- **Health:** `GET /api/health` → `{ "status": "ok" }`
- **Auth:** `POST /api/auth/register`, `/login`, `/logout`; `GET /api/auth/me` (protected)
- Password hashing (bcrypt), JWT generation and validation middleware
- Prisma ORM + PostgreSQL schema and initial migration
- Folder structure: `routes/`, `controllers/`, `services/`, `middlewares/`, `prisma/`, `utils/`
- ESLint + Prettier configured

### Database (Prisma)

Models ready for future phases:

- **User** — profile, level, XP, coins, diamonds, streaks
- **Achievement** / **UserAchievement**
- **Friend** — PENDING, ACCEPTED, REJECTED
- **DailyChallenge**
- **GameSession**

### AI service (`/ai-service`)

- FastAPI app with folder structure: `routes/`, `services/`, `schemas/`
- **Endpoints (mock responses only):**
  - `GET /health`
  - `POST /generate-challenge`
  - `POST /evaluate-drawing`
- `.env.example` for future OpenAI / model path integration

### DevOps / docs

- `.env.example` in frontend, backend, and ai-service
- `docker-compose.yml` for local PostgreSQL (optional)
- Root `.gitignore`

---

## Phase 2 — What has been done

### Authentication (enhanced)

- **Access + refresh JWT** (15m access / 7d refresh, rotation on refresh)
- `POST /api/auth/refresh`, forgot/reset password (mock email logs reset URL in dev)
- Google OAuth **placeholder** (`GET /api/auth/google`, `POST /api/auth/google`)
- Rate limiting on auth routes
- Password minimum **8 characters**

### User & profile

- `PATCH /api/users/me` — username, email, avatar
- `POST /api/users/me/onboarding` — complete onboarding + avatar
- `GET/PATCH /api/users/me/settings` — persisted preferences
- `POST /api/users/me/change-password`, `DELETE /api/users/me`
- `GET /api/users/avatars` — Explorer, Fox, Robot, Owl, Astronaut, Wizard

### Frontend

- Game-style login, register, forgot/reset password
- **4-step onboarding** (welcome → avatar → tutorial → finish)
- Profile with real DB stats, animated XP bar, avatar picker
- Settings persisted to API (account, gameplay, themes, accessibility)
- Auto session restore + **401 refresh interceptor**
- Dashboard shows **live user data** (no mock player merge)

### Database (new tables)

- `UserSettings`, `RefreshToken`, `PasswordResetToken`
- `User.onboardingCompleted`, `User.avatarId`

**Apply Phase 2 migration:**

```bash
cd backend
npm run db:migrate
# migration: 20250603120000_phase2_auth_profile
```

---

## Phase 3 — What has been done

### Gameplay loop

- Routes: `/play`, `/play/:levelId`
- **512×512 canvas** — draw, undo, redo, clear (mouse + touch)
- Countdown timer by difficulty (Easy 120s → Expert 45s)
- Hint system (3 hints, tracked in session)
- Mock evaluation on submit (random confidence 50–100%)
- Pass/fail by difficulty threshold
- Score: `Confidence×10 + TimeRemaining×2 − HintsUsed×50`
- Success / failure modals with Framer Motion + confetti

### APIs

| Method | Endpoint |
|--------|----------|
| GET | `/api/game/levels` |
| GET | `/api/game/challenge/:levelId` |
| GET | `/api/game/stats` |
| POST | `/api/game/start` |
| POST | `/api/game/submit` |
| POST | `/api/game/timeout` |

### Database

- **Level** model (word, clue, hints JSON, difficulty)
- **GameSession** updated (levelId, timeTaken, hintsUsed, result: PENDING/PASSED/FAILED)
- Seed: `npm run db:seed` (4 levels)

**Migration:** `20250603180000_phase3_gameplay`

---

## Phase 4 — What has been done

### Worlds & progression

- **4 worlds** × **20 levels** = 80 total (Nature Explorer, City Life, Technology Hub, Space Odyssey)
- Routes: `/worlds`, `/world/:worldId`, `/play/:levelId`
- Sequential level unlock; world unlock at **80%** (16/20) of previous world
- Level states: locked, unlocked, current, completed, perfect (⭐)
- Candy Crush–style level path grid per world
- **Continue Adventure** on dashboard routes to next playable level
- Progress persisted in `UserProgress` + `LevelCompletion`
- World completion celebration modal

### APIs

| Method | Endpoint |
|--------|----------|
| GET | `/api/worlds` |
| GET | `/api/worlds/:worldId` |
| GET | `/api/worlds/progress` |
| GET | `/api/worlds/continue` |

**After migration:** `npm run db:migrate` then `npm run db:seed` (re-seeds 80 levels; clears old level data).

---

## Phase 5 — What has been done

### Economy system

Three currencies power progression:

| Currency | Purpose |
|----------|---------|
| **XP** | Player leveling (difficulty-based + performance/no-hint bonuses) |
| **Coins** | Primary gameplay currency (level completion + bonuses) |
| **Diamonds** | Premium currency (world completion + level milestones) |

### Backend (`/backend`)

- **Schema:** `User.playerLevel`, `RewardTransaction` model with `RewardType` / `RewardSource` enums
- **Services:** `economyService.js` — award XP/coins/diamonds, level-ups, transaction logging
- **Utils:** `calculatePlayerLevel(totalXP)` — progressive thresholds (L2=500, L3=1000, L4=1700, L5=2500+)
- **Constants:** `constants/economy.js` — reward tables, bonuses, world/milestone diamonds
- **Integration:** Level submit awards economy rewards; world completion awards +500 XP, +250 coins, +5–20 diamonds
- **APIs:**

| Method | Endpoint |
|--------|----------|
| GET | `/api/economy/wallet` |
| GET | `/api/economy/transactions` |

- **Migration:** `20250603210000_phase5_economy`
- **Tests:** `src/tests/economy.test.js` (level calc + reward bonuses)

### Frontend (`/frontend`)

- **Reward flow:** Evaluation → `RewardModal` → `LevelUpModal` (if leveled up) → Success / World Complete
- **Components:** `EconomyCard`, `RewardModal`, `LevelUpModal`, `AnimatedNumber` (Framer Motion)
- **Pages:** Dashboard economy card, Profile economy stats, `/profile/economy` transaction history
- **World Complete:** Shows diamond/XP/coin rewards with animated counters

**After migration:** `npm run db:migrate` (applies Phase 5 economy tables).

---

## Phase 6 — What has been done

### Hint economy

Four hint tiers with strategic resource costs:

| Hint | Cost | Score Penalty |
|------|------|---------------|
| Hint 1 | FREE (auto-unlocked) | — |
| Hint 2 | 50 Coins | -50 pts |
| Hint 3 | 100 Coins | -100 pts |
| Reveal Letter | 1 Diamond (max 3/level) | -75 pts each |

### Backend (`/backend`)

- **Schema:** `Level.hint1/hint2/hint3`, `HintUsage` model, `GameSession` tracking (`coinsSpent`, `diamondsSpent`, `hintCount`, `revealedLetters`)
- **Service:** `hintService.js` — purchase validation, coin/diamond deduction, random letter reveal, analytics
- **Score:** Server-authoritative penalties applied on submit via `calculateHintPenalties`
- **APIs:**

| Method | Endpoint |
|--------|----------|
| POST | `/api/hints/purchase` |
| POST | `/api/hints/reveal-letter` |
| GET | `/api/hints/stats` |

- **Migration:** `20250603220000_phase6_hints`
- **Tests:** `src/tests/hints.test.js`

### Frontend (`/frontend`)

- **HintPanel:** Premium hint cards, purchase confirmations, insufficient funds modals
- **LetterRevealCard:** Animated letter mask (`B _ C _ _ _ _`)
- **Mobile:** Bottom drawer for hints on small screens
- **Success modal:** Base score, hint penalties, coins/diamonds spent, final score
- **Dashboard / Profile:** Hint usage stats and analytics

**After migration:** `npx prisma db push` then `npm run db:seed` (migrates hint columns from JSON).

---

## Phase 7 — What has been done

### Daily challenges & streaks

- **One global challenge per day** (deterministic pool selection by date)
- **Rewards:** +200 Coins, +5 Diamonds, +100 XP (claim once per day)
- **Streak tracking:** Consecutive daily completions; resets if a day is missed
- **Milestones:** 7-day (500 coins), 30-day (1000 coins + 25 diamonds), 100-day (5000 coins + 100 diamonds)

### Backend APIs

| Method | Endpoint |
|--------|----------|
| GET | `/api/daily-challenge/today` |
| POST | `/api/daily-challenge/start` |
| POST | `/api/daily-challenge/complete` |
| POST | `/api/daily-challenge/claim-reward` |
| GET | `/api/daily-challenge/history` |
| GET | `/api/streak` |
| GET | `/api/streak/rewards` |
| POST | `/api/streak/claim` |

### Frontend

- Dashboard daily challenge card (top), streak widget, 30-day calendar
- `/daily-challenge` gameplay (reuses canvas, hints, scoring)
- `/daily-challenge/history` page
- Reward claim & streak milestone modals with Framer Motion animations

**After migration:** `npx prisma db push`

---

## Phase 8 — What has been done

### Achievement engine

12 predefined achievements across 4 categories (Gameplay, Accuracy, Deduction, Streaks) with automatic progress evaluation after level complete, daily challenge, and streak updates.

- **Claim flow:** Unlock automatically → claim rewards manually (coins/diamonds)
- **Rare effects:** Glow, confetti, special borders on rare achievements
- **Pages:** `/achievements` Achievement Center with category sections
- **Dashboard widget:** Recent/next achievement with progress bar
- **Notifications:** Toast + unlock modal on new achievements

### APIs

| Method | Endpoint |
|--------|----------|
| GET | `/api/achievements` |
| GET | `/api/achievements/user` |
| GET | `/api/achievements/progress` |
| POST | `/api/achievements/claim/:achievementId` |

**After migration:** `npx prisma db push --accept-data-loss`

---

## Phase 9 — What has been done

### Friends & Social System

Async friend challenges with identical word/clue/hints/timer for both players. Lightweight social layer — no real-time multiplayer, chat, or guilds.

- **User search:** `/friends/search` by username, email, or player ID
- **Friend requests:** Send, accept, reject with duplicate/self-friend validation
- **Friends list:** `/friends` with online status, challenge, and remove actions
- **Friend profiles:** Read-only stats (XP, coins, streaks, achievements)
- **Friend challenges:** Create → accept → play → winner by score → accuracy → time
- **Rewards:** Winner +100 coins / +50 XP; loser +25 XP
- **Challenge history:** `/friends/challenges/history`
- **Activity feed:** Last 30 activities from friends (level complete, XP, achievements, daily, challenges)
- **Dashboard widget:** Friends count, pending requests, active challenges, recent activity
- **Notifications:** Friend requests, challenge invites, results (navbar bell)

### APIs

| Method | Endpoint |
|--------|----------|
| GET | `/api/friends` |
| GET | `/api/friends/search?q=` |
| GET | `/api/friends/requests` |
| GET | `/api/friends/activity` |
| GET | `/api/friends/stats` |
| GET | `/api/friends/notifications` |
| GET | `/api/friends/profile/:userId` |
| POST | `/api/friends/request` |
| POST | `/api/friends/request/accept` |
| POST | `/api/friends/request/reject` |
| DELETE | `/api/friends/remove` |
| POST | `/api/friends/challenge/create` |
| POST | `/api/friends/challenge/accept` |
| POST | `/api/friends/challenge/decline` |
| GET | `/api/friends/challenge/history` |
| GET | `/api/friends/challenge/active` |
| GET | `/api/friends/challenge/:id` |
| POST | `/api/friends/challenge/:id/start` |
| POST | `/api/friends/challenge/:id/submit` |

**After migration:** `npx prisma db push --accept-data-loss`

---

## Phase 10 — What has been done

### Leaderboards & Competition

Four global leaderboard categories (XP, Level, Coins, Accuracy) with top-3 podium, rank movement tracking, user position card, and player search.

- **Global:** `/leaderboards` with XP / Level / Coins / Accuracy tabs
- **Friends:** `/leaderboards/friends` — compete only with friends
- **Weekly:** Resets every Monday — XP, coins, and levels earned this week
- **Monthly:** Resets on the 1st — current month performance
- **Rank movement:** ▲/▼ indicators from daily snapshots
- **Rank badges:** Legend, Elite, Top 10/50/100 on profile
- **Hall of Fame:** Highest XP, accuracy, streak, challenges won
- **Dashboard widget:** Global, best, weekly, and friends rank + progress bar
- **Auto-update:** Rankings refresh on level complete, daily claim, challenge finish

### APIs

| Method | Endpoint |
|--------|----------|
| GET | `/api/leaderboards/xp` |
| GET | `/api/leaderboards/level` |
| GET | `/api/leaderboards/coins` |
| GET | `/api/leaderboards/accuracy` |
| GET | `/api/leaderboards/friends/xp` (and `/level`, `/coins`, `/accuracy`) |
| GET | `/api/leaderboards/weekly` |
| GET | `/api/leaderboards/monthly` |
| GET | `/api/leaderboards/rank-history` |
| GET | `/api/leaderboards/me` |
| GET | `/api/leaderboards/widget` |
| GET | `/api/leaderboards/search?q=` |
| GET | `/api/leaderboards/hall-of-fame` |
| GET | `/api/leaderboards/player/:userId` |

**After migration:** `npx prisma db push --accept-data-loss`

---

## Phase 11 — What has been done

### AI Challenge Generation System

Dynamic LLM-powered challenges replace static level word banks during gameplay. Architecture: React → Node API → FastAPI AI Service → OpenAI (with 500+ fallback library).

- **AI Service** (`ai-service/`): `POST /api/challenge/generate`, `/difficulty`, `/feedback`
- **Difficulty tiers:** Beginner (1–25), Intermediate (26–75), Advanced (76–150), Expert (151+)
- **Adaptive engine:** Adjusts difficulty from accuracy, win rate, hint usage
- **Player history:** Excludes completed/failed words and today's daily challenge word
- **Caching:** 24-hour cache per user+level (in-memory + optional Redis)
- **Failure feedback:** Personalized AI tips on failed submissions
- **Fallback:** 500+ curated challenges when OpenAI unavailable
- **Admin monitor:** `/admin/ai-challenges` — token usage, difficulty distribution, logs

### Backend APIs

| Method | Endpoint |
|--------|----------|
| POST | `/api/game/challenge` |
| POST | `/api/game/start` (now uses AI challenges) |
| GET | `/api/game/ai/admin` |

### Database

- `AiChallenge` — generated word, clue, hints, difficulty, source
- `AiGenerationLog` — token usage and error tracking

**After migration:** `npx prisma db push --accept-data-loss`

**Start AI service:**
```bash
cd ai-service
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Set `OPENAI_API_KEY` in `ai-service/.env` for live generation (falls back automatically without it).

---

## Phase 12 — What has been done

### Drawing Recognition AI Engine

CNN-based sketch recognition replaces mock confidence scoring. Architecture: React Canvas → Node API → FastAPI Recognition Service → TensorFlow CNN (QuickDraw dataset).

- **Recognition Service** (`drawing-recognition-service/`): `POST /api/predict`, `/api/evaluate`, `/api/model/status`
- **Model:** Conv2D CNN on 28×28 grayscale QuickDraw sketches (20 MVP classes, expandable to 50)
- **Training:** `python -m training.train --quick` (bootstrap) or full training for 85%+ validation accuracy
- **Inference:** Model loaded once at startup; sub-second predictions
- **Pass/fail:** Difficulty thresholds — Beginner 60%, Intermediate 75%, Advanced 85%, Expert 90%
- **Synonyms:** `bike` = `bicycle`, `phone` = `cellphone`, etc. (manual dictionary MVP)
- **Scoring:** `confidence × 1000` recognition score stored per submission
- **Fallback:** Graceful degradation when CNN checkpoint or service unavailable — gameplay never crashes
- **Admin analytics:** `/admin/recognition` — pass rate, failure words, prediction distribution

### Backend APIs

| Method | Endpoint |
|--------|----------|
| POST | `/api/game/submit` (now calls recognition service) |
| POST | `/api/daily-challenge/complete` |
| POST | `/api/friends/challenge/:id/submit` |
| GET | `/api/game/recognition/admin` |

### Database

- `DrawingSubmission` — expected word, prediction, confidence, passed, score, top predictions JSON

**After migration:** `npx prisma db push --accept-data-loss`

**Train the CNN model:**
```bash
cd drawing-recognition-service
pip install -r requirements.txt
python -m training.train --quick
```

**Start recognition service:**
```bash
cd drawing-recognition-service
uvicorn app.main:app --reload --port 8001
```

Set `RECOGNITION_SERVICE_URL=http://localhost:8001` in `backend/.env`.

---

## Phase 13 — What has been done

### AI Evaluation & Adaptive Difficulty System

Personalization layer that adapts challenges based on each player's performance. Architecture: Recognition Result → Evaluation Engine → Performance Analytics → Difficulty Engine → Personalized Challenge.

- **Evaluation module** (`backend/src/modules/evaluation/`): synonym matching, pass/fail, scoring (recognition + time + hint bonuses), feedback generation
- **Difficulty module** (`backend/src/modules/difficulty/`): skill rating, difficulty recommendation, adaptive challenge pools
- **Synonym dictionary** (`synonyms.json`): bike=bicycle, tv=television, sofa=couch, etc.
- **Scoring:** Recognition (confidence × 1000) + Time Bonus (0–200) + Hint Bonus (0–100)
- **Player tracking:** `PlayerPerformance` + `PlayerSkillProfile` tables updated after every game
- **Adaptive selection:** Avoids completed words, retries failed words after cooldown
- **Hint personalization:** Stronger Hint 1 for players who frequently buy Hint 2
- **Admin analytics:** `/admin/adaptive` — accuracy, win rate, difficulty/hint distribution

### Backend APIs

| Method | Endpoint |
|--------|----------|
| GET | `/api/difficulty/recommendation` |
| GET | `/api/difficulty/admin` |
| GET | `/api/challenges/next` |

### Database

- `PlayerPerformance` — games, wins/losses, accuracy, hints, completion time
- `PlayerSkillProfile` — skill score, recommended difficulty

**After migration:** `npx prisma db push --accept-data-loss`

---

## Phase 14 — What has been done

### Analytics & Admin Panel

Operations layer with role-gated admin access, real-time analytics, content management, and exportable reports.

- **Admin auth:** `User.role` (USER/ADMIN) + `adminMiddleware` on all `/api/admin/*` routes
- **Analytics engine** (`backend/src/modules/analytics/`): DAU, MAU, WAU, retention, session duration, completion rate
- **Event tracking:** `AnalyticsEvent` table logs registrations, logins, level starts/completions, hints, achievements, friends
- **Admin dashboard:** KPI cards, Recharts charts, recent activity feed
- **User management:** Search, suspend/reactivate, detail view with stats & history
- **Challenge management:** CRUD on `ChallengeTemplate` (word, difficulty, hints, status)
- **Level management:** View/edit 80 levels across 4 worlds
- **Reward management:** Editable `GameConfiguration` keys (XP, daily rewards, streaks)
- **Reports:** CSV/Excel export for users, gameplay, economy, challenges, AI
- **Admin UI:** `/admin/*` with sidebar layout, React Query + Recharts

### Backend APIs

| Method | Endpoint |
|--------|----------|
| GET | `/api/admin/dashboard` |
| GET | `/api/admin/analytics` |
| GET | `/api/admin/analytics/ai` |
| GET | `/api/admin/analytics/retention` |
| GET | `/api/admin/reports/export?type=&format=` |
| GET/POST/DELETE | `/api/admin/users/*` |
| CRUD | `/api/admin/challenges/*` |
| GET/PUT | `/api/admin/levels/*` |
| GET/PUT | `/api/admin/configs/*` |

### Database

- `AnalyticsEvent`, `UserSession`, `GameConfiguration`, `ChallengeTemplate`
- `User.role`, `User.status` (ACTIVE/SUSPENDED)

**Seed admin account:** `npm run db:seed` creates `admin@sketchquest.ai` / `admin123`

**After migration:** `npx prisma db push --accept-data-loss`

**Admin panel:** [http://localhost:5173/admin](http://localhost:5173/admin) (login as admin)

---

## Prerequisites

Install before you start:

| Tool | Version |
|------|---------|
| [Node.js](https://nodejs.org/) | 18+ |
| [Python](https://www.python.org/) | 3.11+ |
| [PostgreSQL](https://www.postgresql.org/) | 14+ **or** Docker Desktop |

Optional: [SQL Workbench](https://www.mysql.com/products/workbench/) or any PostgreSQL GUI to inspect the database.

---

## Run the project from scratch

Clone or open the repo, then follow these steps in order.

### Step 0 — Open the project root

```bash
cd sketchquest-ai
```

All paths below are relative to this folder.

---

### Step 1 — PostgreSQL database

**Option A — Docker (recommended if port 5432 is free)**

```bash
docker compose up -d
```

Default connection (matches `backend/.env.example`):

```text
postgresql://postgres:postgres@localhost:5432/sketchquest?schema=public
```

**Option B — Existing PostgreSQL**

1. Create a database named `sketchquest`.
2. Note your username, password, host, and port.

If port **5432** is already in use, either stop the other service or change the port in `docker-compose.yml` and update `DATABASE_URL` accordingly.

---

### Step 2 — Backend setup

```bash
cd backend
npm install
```

Copy environment file and edit if needed:

```bash
# Windows PowerShell
copy .env.example .env

# macOS / Linux
cp .env.example .env
```

Edit `backend/.env`:

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/sketchquest?schema=public"
JWT_SECRET="your-long-random-secret-key"
PORT=5000
```

Generate Prisma client and apply migrations:

```bash
npm run db:generate
npm run db:migrate
```

When prompted for a migration name, you can use `init` or press Enter.

Start the API:

```bash
npm run dev
```

Verify: open [http://localhost:5000/api/health](http://localhost:5000/api/health) — you should see:

```json
{ "status": "ok" }
```

Leave this terminal running.

---

### Step 3 — Frontend setup

Open a **new** terminal:

```bash
cd frontend
npm install
```

Copy environment file:

```bash
# Windows PowerShell
copy .env.example .env

# macOS / Linux
cp .env.example .env
```

Default `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the app:

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

Leave this terminal running.

---

### Step 4 — AI service setup (optional for Phase 1 UI)

Open a **third** terminal:

```bash
cd ai-service
```

Create and activate a virtual environment:


```bash
# Windows
python -m venv venv
venv\Scripts\activate

# macOS / Linux
python3 -m venv venv
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Copy environment file:

```bash
# Windows PowerShell
copy .env.example .env

# macOS / Linux
cp .env.example .env
```

Start FastAPI:

```bash
# Windows (from ai-service with venv activated)
uvicorn app.main:app --reload --port 8000

# Or without activating venv on Windows
venv\Scripts\uvicorn app.main:app --reload --port 8000
```

Verify:

- [http://localhost:8000/health](http://localhost:8000/health)
- API docs: [http://localhost:8000/docs](http://localhost:8000/docs)

---

### Step 5 — Create an account and test auth

1. Go to [http://localhost:5173](http://localhost:5173).
2. Click **Register** and create a user (username, email, password).
3. You should land on **Dashboard** with your profile data from the API.
4. Visit **Profile** and **Settings** — routes require a valid JWT.
5. Use **Logout** from the nav; you should be redirected to log in again.

---

## Running all services (summary)

| Service | Directory | Command | URL |
|---------|-----------|---------|-----|
| PostgreSQL | `sketchquest-ai/` | `docker compose up -d` | `localhost:5432` |
| Backend | `backend/` | `npm run dev` | http://localhost:5000 |
| Frontend | `frontend/` | `npm run dev` | http://localhost:5173 |
| AI service | `ai-service/` | `uvicorn app.main:app --reload --port 8000` | http://localhost:8000 |
| Recognition service | `drawing-recognition-service/` | `uvicorn app.main:app --reload --port 8001` | http://localhost:8001 |

---

## Environment variables reference

### Frontend — `frontend/.env`

| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | Backend API base URL (e.g. `http://localhost:5000/api`) |

### Backend — `backend/.env`

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Secret for signing JWT tokens |
| `PORT` | API port (default `5000`) |
| `AI_SERVICE_URL` | Challenge generation service (default `http://localhost:8000`) |
| `RECOGNITION_SERVICE_URL` | Drawing recognition service (default `http://localhost:8001`) |

### AI service — `ai-service/.env`

| Variable | Description |
|----------|-------------|
| `OPENAI_API_KEY` | Reserved for Phase 2+ |
| `MODEL_PATH` | Reserved for local model path |

---

## Useful commands

```bash
# Backend
cd backend
npm run dev          # Start API with nodemon
npm run db:migrate   # Apply Prisma migrations
npm run db:push      # Push schema without migration (dev only)
npm run lint
npm run format

# Frontend
cd frontend
npm run dev          # Dev server
npm run build        # Production build
npm run lint
npm run format
```

---

## API reference (Phase 1)

### Health

```http
GET /api/health
```

### Authentication

| Method | Endpoint | Auth |
|--------|----------|------|
| POST | `/api/auth/register` | No |
| POST | `/api/auth/login` | No |
| POST | `/api/auth/refresh` | No (body: `refreshToken`) |
| POST | `/api/auth/logout` | No (body: `refreshToken`) |
| POST | `/api/auth/forgot-password` | No |
| POST | `/api/auth/reset-password` | No |
| GET | `/api/auth/google` | No |
| GET | `/api/auth/me` | Bearer access token |

Register/login responses include `accessToken`, `refreshToken`, and `user`.

Register body example:

```json
{
  "username": "SketchHero",
  "email": "hero@example.com",
  "password": "secret123"
}
```

---

## Troubleshooting

**`P1000` / authentication failed (Prisma)**  
Update `DATABASE_URL` in `backend/.env` with the correct PostgreSQL user and password.

**Port 5432 already allocated**  
Another PostgreSQL instance is running. Use that instance and create `sketchquest`, or change the Docker port in `docker-compose.yml`.

**Frontend cannot reach API**  
Confirm backend is on port 5000 and `VITE_API_URL` ends with `/api`. Restart `npm run dev` after changing `.env`.

**CORS errors**  
Backend allows `http://localhost:5173` by default. If you use another port, update `cors` origins in `backend/src/index.js`.

**Prisma migrate fails on first run**  
Ensure the database exists and `DATABASE_URL` is correct, then run `npm run db:generate` and `npm run db:migrate` again.

**`EPERM` on `prisma generate` (Windows)**  
Another process is locking `query_engine-windows.dll.node` — usually a running backend (`npm run dev`), nodemon, or Cursor’s terminal. Stop the API first, then:

```powershell
# Stop all Node processes (close dev servers first if you prefer)
Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force

cd backend
Remove-Item -Recurse -Force node_modules\.prisma\client -ErrorAction SilentlyContinue
npm run db:generate
```

If it still fails, close extra terminals, pause antivirus briefly, or restart VS Code/Cursor and retry.

---

## Project structure

```text
sketchquest-ai/
├── frontend/              # React UI
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── layouts/
│       ├── services/
│       ├── hooks/
│       ├── utils/
│       ├── constants/
│       └── assets/
├── backend/               # Express API
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── migrations/
│   └── src/
│       ├── routes/
│       ├── controllers/
│       ├── services/
│       ├── middlewares/
│       └── utils/
├── ai-service/            # FastAPI mocks
│   └── app/
│       ├── routes/
│       ├── services/
│       └── schemas/
├── docker-compose.yml
└── README.md
```

---

## Tech stack

| Layer | Technologies |
|-------|----------------|
| Frontend | React, React Router, Tailwind CSS, Axios, Vite |
| Backend | Node.js, Express, Prisma, PostgreSQL, JWT, bcrypt |
| AI service | Python, FastAPI, Pydantic, Uvicorn |

---

## Next phase (Phase 3 preview)

- Drawing canvas and sketch submission
- Level progression and scoring
- Real AI challenge generation and recognition
- Rewards, achievements, friends, and leaderboards

---

*SketchQuest AI — Phase 4 complete. 80 levels across 4 unlockable worlds.*
