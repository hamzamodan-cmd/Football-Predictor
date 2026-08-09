/**
 * TOUCHLINE — player search component
 * Debounces input, calls the backend proxy, renders results inline.
 * Falls back to labeled demo data if the backend/API key isn't ready yet.
 */
const Touchline = window.Touchline || {};

Touchline.SearchBar = (() => {
  function init(rootSelector) {
    const root = document.querySelector(rootSelector);
    if (!root) return;

    const input = root.querySelector('[data-search-input]');
    const resultsEl = root.querySelector('[data-search-results]');
    const { SEARCH_DEBOUNCE_MS, SEARCH_MIN_CHARS } = window.TOUCHLINE_CONFIG;

    let debounceHandle = null;
    let requestToken = 0;

    input.addEventListener('input', () => {
      const query = input.value.trim();
      window.clearTimeout(debounceHandle);

      if (query.length < SEARCH_MIN_CHARS) {
        hide();
        return;
      }

      debounceHandle = window.setTimeout(() => runSearch(query), SEARCH_DEBOUNCE_MS);
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') hide();
    });

    document.addEventListener('click', (e) => {
      if (!root.contains(e.target)) hide();
    });

    async function runSearch(query) {
      const token = ++requestToken;
      showLoading();

      try {
        const data = await Touchline.Api.searchPlayers(query);
        if (token !== requestToken) return; // stale response
        renderResults(data.players || [], { demo: false });
      } catch (err) {
        if (token !== requestToken) return;
        // Backend unreachable or key not configured yet — show demo data,
        // clearly labeled, filtered client-side to feel responsive.
        const demoMatches = window.TOUCHLINE_DEMO.players.filter((p) =>
          p.name.toLowerCase().includes(query.toLowerCase())
        );
        renderResults(demoMatches.length ? demoMatches : window.TOUCHLINE_DEMO.players, {
          demo: true,
        });
      }
    }

    function showLoading() {
      resultsEl.innerHTML = `
        <div class="search-results__status">
          <span class="spinner" aria-hidden="true"></span>
          Searching the database…
        </div>`;
      show();
    }

    function renderResults(players, { demo }) {
      if (!players.length) {
        resultsEl.innerHTML = `
          <div class="search-results__status">
            No players matched that search. Try a different spelling or full surname.
          </div>`;
        show();
        return;
      }

      const banner = demo
        ? `<div class="search-results__status">
             <span class="badge badge--demo">Demo data</span>
             Connect an API-Football key to search live players.
           </div>`
        : '';

      const rows = players
        .slice(0, 8)
        .map(
          (p) => `
          <a class="search-result" href="players.html?id=${encodeURIComponent(p.id)}">
            ${
              p.photo
                ? `<img class="search-result__avatar" src="${p.photo}" alt="" loading="lazy">`
                : `<span class="search-result__avatar" aria-hidden="true"></span>`
            }
            <span class="search-result__info">
              <span class="search-result__name">${escapeHtml(p.name)}</span>
              <span class="search-result__meta">${escapeHtml(p.position || 'Player')} · ${escapeHtml(
                p.nationality || '—'
              )}</span>
            </span>
            <span class="search-result__team">${escapeHtml(p.team || '')}</span>
          </a>`
        )
        .join('');

      resultsEl.innerHTML = banner + rows;
      show();
    }

    function show() {
      resultsEl.classList.add('is-visible');
    }
    function hide() {
      resultsEl.classList.remove('is-visible');
    }

    function escapeHtml(str) {
      return String(str).replace(/[&<>"']/g, (c) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[c]);
    }
  }

  return { init };
})();

window.Touchline = Touchline;
