/**
 * API-Football client.
 *
 * This is the ONLY file that ever sees API_FOOTBALL_KEY. Routes call the
 * functions exported here; nothing upstream of this module touches the
 * key or the raw API-Football payload shape — route handlers get back
 * data already normalized for the frontend.
 *
 * Docs: https://www.api-football.com/documentation-v3
 */
const { TtlCache } = require('../utils/cache');

const cache = new TtlCache();

const HOST = process.env.API_FOOTBALL_HOST || 'v3.football.api-sports.io';
const KEY = process.env.API_FOOTBALL_KEY || '';
const BASE_URL = `https://${HOST}`;

// RapidAPI and a direct API-Sports subscription expect different headers
// for the same underlying API — pick the right set based on the host.
function buildHeaders() {
  if (HOST.includes('rapidapi.com')) {
    return {
      'x-rapidapi-key': KEY,
      'x-rapidapi-host': HOST,
    };
  }
  return {
    'x-apisports-key': KEY,
  };
}

function isConfigured() {
  return Boolean(KEY);
}

class UpstreamError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'UpstreamError';
    this.status = status || 502;
  }
}

async function callApiFootball(endpoint, params = {}, { ttlMs = 5 * 60 * 1000 } = {}) {
  if (!isConfigured()) {
    throw new UpstreamError('API_FOOTBALL_KEY is not configured on the server.', 503);
  }

  const url = new URL(endpoint, BASE_URL);
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v);
  });

  const cacheKey = url.toString();

  return cache.wrap(cacheKey, ttlMs, async () => {
    const res = await fetch(url.toString(), { headers: buildHeaders() });

    if (!res.ok) {
      throw new UpstreamError(`API-Football responded with ${res.status}`, res.status);
    }

    const json = await res.json();

    if (Array.isArray(json.errors) ? json.errors.length : Object.keys(json.errors || {}).length) {
      throw new UpstreamError(
        typeof json.errors === 'object' ? JSON.stringify(json.errors) : String(json.errors),
        502
      );
    }

    return json;
  });
}

/* ---------------------------------------------------------------------
   Normalizers — shape API-Football's response into what the frontend
   components expect (see public/js/api.js and demoData.js for the
   equivalent demo shapes these should match).
   --------------------------------------------------------------------- */

function normalizePlayerSearchResult(item) {
  const player = item.player || {};
  const stat = (item.statistics && item.statistics[0]) || {};
  return {
    id: player.id,
    name: player.name,
    photo: player.photo,
    nationality: player.nationality,
    position: stat.games && stat.games.position,
    team: stat.team && stat.team.name,
  };
}

function normalizeTopScorer(item, rank) {
  const player = item.player || {};
  const stat = (item.statistics && item.statistics[0]) || {};
  return {
    rank,
    id: player.id,
    name: player.name,
    avatar: player.photo,
    team: stat.team && stat.team.name,
    value: String((stat.goals && stat.goals.total) || 0),
  };
}

async function searchPlayers(query, { season } = {}) {
  const currentSeason = season || new Date().getFullYear();
  const data = await callApiFootball('/players', {
    search: query,
    season: currentSeason,
  });
  const players = (data.response || []).map(normalizePlayerSearchResult);
  return { players };
}

async function getPlayerById(id, { season } = {}) {
  const currentSeason = season || new Date().getFullYear();
  const data = await callApiFootball('/players', { id, season: currentSeason });
  const item = (data.response || [])[0];
  if (!item) return null;
  return {
    ...normalizePlayerSearchResult(item),
    statistics: item.statistics,
    birth: item.player.birth,
    height: item.player.height,
    weight: item.player.weight,
  };
}

async function getTopScorers(leagueId, season) {
  const currentSeason = season || new Date().getFullYear();
  const data = await callApiFootball(
    '/players/topscorers',
    { league: leagueId, season: currentSeason },
    { ttlMs: 15 * 60 * 1000 }
  );
  const leaders = (data.response || []).slice(0, 5).map(normalizeTopScorer);
  return { leaders };
}

async function searchTeams(query) {
  const data = await callApiFootball('/teams', { search: query });
  const teams = (data.response || []).map((item) => ({
    id: item.team.id,
    name: item.team.name,
    logo: item.team.logo,
    country: item.team.country,
    founded: item.team.founded,
    venue: item.venue && item.venue.name,
  }));
  return { teams };
}

async function getLeagues(country) {
  const data = await callApiFootball(
    '/leagues',
    { country },
    { ttlMs: 60 * 60 * 1000 }
  );
  const leagues = (data.response || []).map((item) => ({
    id: item.league.id,
    name: item.league.name,
    logo: item.league.logo,
    country: item.country && item.country.name,
    season: (item.seasons || []).slice(-1)[0],
  }));
  return { leagues };
}

async function getFixtures({ league, season, date, live } = {}) {
  const data = await callApiFootball(
    '/fixtures',
    { league, season, date, live: live ? 'all' : undefined },
    { ttlMs: live ? 30 * 1000 : 5 * 60 * 1000 }
  );
  const fixtures = (data.response || []).map((item) => ({
    id: item.fixture.id,
    date: item.fixture.date,
    status: item.fixture.status && item.fixture.status.short,
    minute: item.fixture.status && item.fixture.status.elapsed,
    home: item.teams.home.name,
    away: item.teams.away.name,
    homeGoals: item.goals.home,
    awayGoals: item.goals.away,
    league: item.league && item.league.name,
  }));
  return { fixtures };
}

module.exports = {
  isConfigured,
  searchPlayers,
  getPlayerById,
  getTopScorers,
  searchTeams,
  getLeagues,
  getFixtures,
  UpstreamError,
};
