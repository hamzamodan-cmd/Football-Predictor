/**
 * TOUCHLINE — homepage
 */
(function () {
  document.addEventListener('DOMContentLoaded', async () => {
    scatterPitchDots();
    Touchline.SearchBar.init('[data-search-panel]');
    await loadTicker();
    await loadLeaderboard();
    renderChart(window.TOUCHLINE_DEMO.chart, { demo: true });
    setStatus({ demo: true });
  });

  // Sprinkle a few pulsing "event" dots across the hero pitch background.
  function scatterPitchDots() {
    const stage = document.querySelector('[data-pitch-dots]');
    if (!stage) return;
    const positions = [
      [22, 30], [68, 18], [78, 62], [35, 74], [52, 45], [12, 58],
    ];
    positions.forEach(([x, y], i) => {
      const dot = document.createElement('span');
      dot.className = 'pitch-stage__dot';
      dot.style.left = x + '%';
      dot.style.top = y + '%';
      dot.style.animationDelay = i * 0.35 + 's';
      stage.appendChild(dot);
    });
  }

  async function loadTicker() {
    try {
      const data = await Touchline.Api.getStatusSnapshot();
      Touchline.Ticker.init('[data-ticker]', data.ticker);
      setStatus({ demo: false });
    } catch (err) {
      Touchline.Ticker.init('[data-ticker]', window.TOUCHLINE_DEMO.ticker);
    }
  }

  async function loadLeaderboard() {
    const list = document.querySelector('[data-leaderboard]');
    if (!list) return;
    let leaders = window.TOUCHLINE_DEMO.leaders;
    let demo = true;

    try {
      const data = await Touchline.Api.getTopScorers(39, new Date().getFullYear());
      if (data.leaders && data.leaders.length) {
        leaders = data.leaders;
        demo = false;
      }
    } catch (err) {
      /* keep demo fallback */
    }

    list.innerHTML = leaders
      .map(
        (p) => `
        <li class="leader-row">
          <span class="leader-row__rank mono">${String(p.rank).padStart(2, '0')}</span>
          ${
            p.avatar
              ? `<img class="leader-row__avatar" src="${p.avatar}" alt="">`
              : `<span class="leader-row__avatar" aria-hidden="true"></span>`
          }
          <span>
            <span class="leader-row__name">${p.name}</span><br>
            <span class="leader-row__team">${p.team}</span>
          </span>
          <span class="leader-row__value">${p.value}</span>
        </li>`
      )
      .join('');

    const badge = document.querySelector('[data-leaderboard-badge]');
    if (badge) badge.style.display = demo ? 'inline-flex' : 'none';
  }

  function renderChart(chartData) {
    const canvas = document.getElementById('contributionChart');
    if (!canvas || typeof Chart === 'undefined') return;

    const styles = getComputedStyle(document.documentElement);
    const lime = styles.getPropertyValue('--chalk-lime').trim();
    const turf = styles.getPropertyValue('--turf-bright').trim();
    const mist = styles.getPropertyValue('--mist').trim();
    const gridColor = 'rgba(255,255,255,0.06)';

    new Chart(canvas.getContext('2d'), {
      type: 'bar',
      data: {
        labels: chartData.labels,
        datasets: [
          {
            label: 'Goals',
            data: chartData.goals,
            backgroundColor: lime,
            borderRadius: 4,
            maxBarThickness: 22,
          },
          {
            label: 'Assists',
            data: chartData.assists,
            backgroundColor: turf,
            borderRadius: 4,
            maxBarThickness: 22,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: { color: mist, font: { family: 'Inter', size: 11 } },
            position: 'top',
            align: 'end',
          },
        },
        scales: {
          x: {
            ticks: { color: mist, font: { family: 'Space Grotesk', size: 11 } },
            grid: { display: false },
          },
          y: {
            ticks: { color: mist, font: { family: 'JetBrains Mono', size: 10 } },
            grid: { color: gridColor },
            beginAtZero: true,
          },
        },
      },
    });
  }

  function setStatus({ demo }) {
    const dot = document.querySelector('[data-status-dot]');
    const label = document.querySelector('[data-status-label]');
    if (!dot || !label) return;
    dot.classList.toggle('is-demo', demo);
    dot.classList.toggle('is-live', !demo);
    label.textContent = demo
      ? 'Running on demo data — add an API-Football key to go live'
      : 'Connected to API-Football';
  }
})();
