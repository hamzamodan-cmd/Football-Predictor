/**
 * TOUCHLINE — frontend config
 *
 * The browser only ever talks to OUR backend (same origin, /api/*).
 * The API-Football key lives in server/.env and is never sent to the client.
 * See server/services/apiFootball.js for the proxy that actually calls
 * API-Football.
 */
window.TOUCHLINE_CONFIG = {
  API_BASE: '/api',
  SEARCH_DEBOUNCE_MS: 320,
  SEARCH_MIN_CHARS: 3,
};
