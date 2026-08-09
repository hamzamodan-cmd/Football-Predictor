/**
 * TOUCHLINE — ticker component
 * Renders a scrolling strip of quick stats. Duplicates the item set once
 * so the CSS marquee (-50% transform) loops seamlessly.
 */
const Touchline = window.Touchline || {};

Touchline.Ticker = (() => {
  function init(rootSelector, items) {
    const root = document.querySelector(rootSelector);
    if (!root) return;
    const track = root.querySelector('[data-ticker-track]');
    if (!track) return;

    const html = items
      .map(
        (item) => `
        <span class="ticker__item">
          <span class="ticker__label">${item.label}</span>
          <span class="ticker__value mono">${item.value}</span>
        </span>`
      )
      .join('');

    // duplicate for a seamless loop
    track.innerHTML = html + html;
  }

  return { init };
})();

window.Touchline = Touchline;
