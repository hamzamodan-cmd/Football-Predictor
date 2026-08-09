const express = require('express');
const apiFootball = require('../services/apiFootball');

const router = express.Router();

// GET /api/leagues?country=England
router.get('/', async (req, res, next) => {
  try {
    const result = await apiFootball.getLeagues(req.query.country);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
