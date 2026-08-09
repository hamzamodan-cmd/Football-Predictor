const express = require('express');
const apiFootball = require('../services/apiFootball');

const router = express.Router();

// GET /api/players/search?q=haaland
router.get('/search', async (req, res, next) => {
  const query = (req.query.q || '').trim();
  if (query.length < 3) {
    return res.status(400).json({ message: 'Query must be at least 3 characters.' });
  }
  try {
    const result = await apiFootball.searchPlayers(query);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// GET /api/players/top-scorers?league=39&season=2024
router.get('/top-scorers', async (req, res, next) => {
  const { league = 39, season } = req.query;
  try {
    const result = await apiFootball.getTopScorers(league, season);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// GET /api/players/:id
router.get('/:id', async (req, res, next) => {
  try {
    const player = await apiFootball.getPlayerById(req.params.id, {
      season: req.query.season,
    });
    if (!player) {
      return res.status(404).json({ message: 'Player not found.' });
    }
    res.json(player);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
