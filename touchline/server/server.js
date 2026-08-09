/**
 * Touchline server
 *
 * Serves the static frontend from /public and exposes a small REST API
 * under /api that proxies API-Football. The frontend never sees
 * API_FOOTBALL_KEY — it only calls same-origin /api/* routes.
 */
require('dotenv').config();

const path = require('path');
const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

const playersRouter = require('./routes/players');
const teamsRouter = require('./routes/teams');
const leaguesRouter = require('./routes/leagues');
const matchesRouter = require('./routes/matches');
const statusRouter = require('./routes/status');
const { UpstreamError } = require('./services/apiFootball');

const app = express();
const PORT = process.env.PORT || 3000;

// ---- CORS: same-origin always works; extra origins are opt-in via env ----
const allowedOrigins = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins.length ? allowedOrigins : true,
  })
);

// ---- Rate limit the API surface so one client can't burn the quota ----
app.use(
  '/api',
  rateLimit({
    windowMs: 60 * 1000,
    max: 60,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Too many requests — please slow down.' },
  })
);

app.use(express.json());

// ---- API routes ----
app.use('/api/players', playersRouter);
app.use('/api/teams', teamsRouter);
app.use('/api/leagues', leaguesRouter);
app.use('/api/matches', matchesRouter);
app.use('/api/status', statusRouter);

// ---- Static frontend ----
app.use(express.static(path.join(__dirname, '..', 'public')));

// ---- 404 for unmatched /api routes ----
app.use('/api', (req, res) => {
  res.status(404).json({ message: 'Not found.' });
});

// ---- Central error handler ----
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err instanceof UpstreamError) {
    return res.status(err.status).json({ message: err.message });
  }
  console.error(err);
  res.status(500).json({ message: 'Something went wrong on our end.' });
});

app.listen(PORT, () => {
  console.log(`Touchline server running at http://localhost:${PORT}`);
});
