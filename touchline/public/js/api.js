/**
 * TOUCHLINE — API client
 *
 * Every call goes to our own backend (see config.API_BASE), which in turn
 * calls API-Football with the server-side key. Nothing here ever touches
 * a third-party key directly.
 */
const Touchline = window.Touchline || {};

Touchline.Api = (() => {
  const { API_BASE } = window.TOUCHLINE_CONFIG;

  async function request(path, params = {}) {
    const url = new URL(API_BASE + path, window.location.origin);
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, value);
      }
    });

    const res = await fetch(url.toString(), {
      headers: { Accept: 'application/json' },
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new ApiError(body.message || `Request failed (${res.status})`, res.status);
    }

    return res.json();
  }

  class ApiError extends Error {
    constructor(message, status) {
      super(message);
      this.name = 'ApiError';
      this.status = status;
    }
  }

  return {
    searchPlayers(query) {
      return request('/players/search', { q: query });
    },
    getPlayer(id) {
      return request(`/players/${id}`);
    },
    getTopScorers(leagueId, season) {
      return request('/players/top-scorers', { league: leagueId, season });
    },
    getStatusSnapshot() {
      return request('/status');
    },
    ApiError,
  };
})();

window.Touchline = Touchline;
