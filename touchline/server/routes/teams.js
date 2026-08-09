const express = require('express');
const apiFootball = require('../services/apiFootball');

const router = express.Router();

// GET /api/teams/search?q=arsenal
router.get('/search', async (req, res, next) => {
  const query = (req.query.q || '').trim();
  if (query.length < 3) {
    return res.status(400).json({ message: 'Query must be at least 3 characters.' });
  }
  try {
    const result = await apiFootball.searchTeams(query);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
