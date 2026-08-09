const express = require('express');
const apiFootball = require('../services/apiFootball');

const router = express.Router();

// A small, fixed set of leagues to pull one headline stat from each —
// keeps the homepage ticker cheap on quota. League IDs are API-Football's.
const TICKER_LEAGUES = [
  { id: 39, label: 'Top scorer · Premier League' },
  { id: 140, label: 'Top scorer · La Liga' },
  { id: 135, label: 'Top scorer · Serie A' },
  { id: 78, label: 'Top scorer · Bundesliga' },
];

// GET /api/status — reports whether the API key is configured, and a
// small live ticker snapshot when it is.
router.get('/', async (req, res, next) => {
  if (!apiFootball.isConfigured()) {
    return res.status(503).json({
      configured: false,
      message: 'API_FOOTBALL_KEY is not set — see .env.example.',
    });
  }

  try {
    const results = await Promise.allSettled(
      TICKER_LEAGUES.map((l) => apiFootball.getTopScorers(l.id))
    );

    const ticker = results
      .map((r, i) => {
        if (r.status !== 'fulfilled' || !r.value.leaders.length) return null;
        const top = r.value.leaders[0];
        return { label: TICKER_LEAGUES[i].label, value: `${top.name} — ${top.value} G` };
      })
      .filter(Boolean);

    res.json({ configured: true, ticker });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
