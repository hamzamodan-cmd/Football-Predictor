const express = require('express');
const apiFootball = require('../services/apiFootball');

const router = express.Router();

// GET /api/matches?league=39&season=2024&date=2024-05-01&live=true
router.get('/', async (req, res, next) => {
  const { league, season, date, live } = req.query;
  try {
    const result = await apiFootball.getFixtures({
      league,
      season,
      date,
      live: live === 'true',
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
