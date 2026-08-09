# Touchline — Soccer Statistics & Analytics Platform

A modular soccer analytics site: player search, statistics, comparisons,
teams, leagues and matches, backed by real data from **API-Football**.

This first build ships a fully designed, working **homepage/dashboard**
(live player search, stat ticker, top-scorer leaderboard, a season chart,
and a heatmap preview) plus a **real backend proxy** for API-Football, and
on-brand placeholder shells for the other five nav sections so the app's
navigation and architecture are complete end to end.

---

## 1. Project structure

```
touchline/
├── package.json
├── .env.example          # copy to .env and add your API-Football key
├── .gitignore
│
├── server/                        # Node/Express backend
│   ├── server.js                  # app entry point, mounts routes, serves /public
│   ├── routes/
│   │   ├── players.js             # /api/players/search, /:id, /top-scorers
│   │   ├── teams.js                # /api/teams/search
│   │   ├── leagues.js              # /api/leagues
│   │   ├── matches.js              # /api/matches (fixtures/live scores)
│   │   └── status.js               # /api/status — homepage ticker snapshot
│   ├── services/
│   │   └── apiFootball.js          # the ONLY file that touches the API key;
│   │                                 calls API-Football and normalizes responses
│   └── utils/
│       └── cache.js                # in-memory TTL cache to save API quota
│
└── public/                         # static frontend (served by Express)
    ├── index.html                  # homepage / dashboard
    ├── players.html                # section shell — search & profiles (roadmap below)
    ├── compare.html                # section shell — head-to-head comparisons
    ├── teams.html                  # section shell — team stats
    ├── leagues.html                # section shell — standings & leaderboards
    ├── matches.html                # section shell — fixtures & live events
    │
    ├── css/
    │   ├── variables.css           # design tokens (color, type, spacing, motion)
    │   ├── base.css                # reset + global element styles
    │   ├── layout.css              # nav, containers, grid, footer
    │   ├── components.css          # buttons, search, cards, ticker, badges…
    │   ├── animations.css          # hero radar-sweep signature, scroll reveal
    │   └── pages/
    │       ├── home.css            # homepage-only layout
    │       └── stub.css            # shared shell for the 5 in-progress pages
    │
    └── js/
        ├── config.js                # frontend runtime config (API base path only)
        ├── demoData.js              # labeled fallback data if the backend/key isn't ready
        ├── api.js                   # fetch wrapper — talks only to our own /api/*
        ├── nav.js                   # mobile nav, active link, scroll-reveal (all pages)
        ├── components/
        │   ├── searchBar.js         # debounced player search + results dropdown
        │   └── ticker.js            # scrolling stat strip
        └── pages/
            └── home.js               # wires up the homepage's dynamic pieces
```

**Why this split:** the frontend is plain HTML/CSS/JS with no build step —
open `public/index.html`'s served version and everything just works. CSS is
broken into tokens → base → layout → components → page-specific, and JS
into config → api client → shared chrome → reusable components → page
orchestrators, so new pages (a real `players.html` profile view, a
`compare.html` builder, etc.) can reuse the same pieces without duplicating
logic.

---

## 2. How the API key stays out of the frontend

The browser **never** sees `API_FOOTBALL_KEY`. The flow is:

```
Browser (public/js/api.js)
    │  fetch('/api/players/search?q=...')     ← same-origin, no key
    ▼
Express server (server/routes/players.js)
    │  calls apiFootball.searchPlayers(query)
    ▼
server/services/apiFootball.js
    │  reads process.env.API_FOOTBALL_KEY (from .env, never committed)
    │  adds the correct auth header, calls api-sports.io directly
    ▼
API-Football
```

`server/services/apiFootball.js` is the single choke point: it's the only
module that imports the key, builds upstream requests, and normalizes raw
API-Football payloads into the small, stable shapes the frontend expects
(`{ players: [...] }`, `{ leaders: [...] }`, etc.). If API-Football ever
changes its response format, only that file needs to change.

---

## 3. Running it locally

**Requirements:** Node.js 18+ (uses the built-in `fetch`).

```bash
# 1. Install dependencies
npm install

# 2. Configure your API key
cp .env.example .env
# then edit .env and set API_FOOTBALL_KEY=your_real_key

# 3. Start the server
npm start
# or, for auto-restart on file changes:
npm run dev
```

Then open **http://localhost:3000** — the Express server serves the
frontend and the API from the same origin, so there's nothing else to
configure or proxy.

### Getting an API-Football key

API-Football is distributed two ways; either works with this project —
just set `API_FOOTBALL_HOST` in `.env` to match:

- **Via RapidAPI** (free tier available): subscribe at
  rapidapi.com/api-sports/api/api-football, then set
  `API_FOOTBALL_HOST=api-football-v1.p.rapidapi.com`.
- **Direct API-Sports account**: sign up at dashboard.api-football.com,
  then keep the default `API_FOOTBALL_HOST=v3.football.api-sports.io`.

`server/services/apiFootball.js` automatically sends the right auth header
(`x-rapidapi-key` vs. `x-apisports-key`) based on which host you set.

### Running without a key yet

The app is fully browsable with no key configured. The backend returns a
clear `503` for any live-data route, and the frontend catches that and
falls back to **clearly labeled demo data** (look for the amber "Demo
data" badges) so the design and interactions are still evaluable end to
end. Every place this happens is intentional and visible — it's not
silently faking real data.

---

## 4. What's built vs. what's next

**Built now:**
- Full design system (tokens, layout, components) shared by every page
- Homepage: hero with a signature animated radar/pitch background, live
  player search (debounced, connects to the real backend), a scrolling
  stat ticker, an overview stat strip, a six-item feature grid into every
  planned section, a top-scorers leaderboard + goals/assists bar chart
  (Chart.js), and a heatmap-preview teaser section
- Express backend with a real API-Football proxy, response normalization,
  in-memory caching, rate limiting, and graceful demo-data fallback
- Working, on-brand shell pages (with clear in-app roadmaps) for Players,
  Compare, Teams, Leagues and Matches, so navigation is complete today

**Recommended build order from here:**
1. **Player profile page** (`players.html?id=`) — bio header, season stat
   panels (shooting, passing, defense), pulling from the existing
   `GET /api/players/:id` route.
2. **Shot/touch heatmap** on an SVG pitch — the homepage teaser section
   already has the pitch SVG and dot-styling to extend; this needs event
   or shot-location data from API-Football's fixture events endpoint.
3. **Compare builder** — two-player picker (reuses `searchBar.js`) feeding
   a radar chart and a per-90 stat table.
4. **Teams and Leagues pages** — the backend routes
   (`/api/teams/search`, `/api/leagues`) already exist; these pages need
   UI built against them, following the same pattern as `players.js`/
   `home.js`.
5. **Matches page** — fixture list and live-score polling against the
   existing `/api/matches` route, then a match detail view with an event
   timeline.
6. **1v1 simulation** — once real per-90 and strength/weakness data is
   flowing from steps 1–3, this becomes a client-side model that blends
   two players' normalized stats into a simulated outcome — a good
   candidate for its own `server/services/simulation.js` once the
   underlying stats are reliable.

Each of these can be built as a new page + a new route file without
touching what already exists — that's the reason for the current split.
