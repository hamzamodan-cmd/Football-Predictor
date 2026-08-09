/**
 * TOUCHLINE — demo fallback data
 *
 * Shown ONLY when a request to our backend fails (e.g. no API-Football
 * key configured yet, or the server isn't running). This keeps the UI
 * demonstrable out of the box, and every place it's used is labeled
 * "Demo data" in the interface — see badge--demo in components.css.
 * Replace-by-default: as soon as the backend answers, this is unused.
 */
window.TOUCHLINE_DEMO = {
  ticker: [
    { label: 'Top scorer · Premier League', value: 'E. Haaland — 27 G' },
    { label: 'Most assists · La Liga', value: 'J. Bellingham — 14 A' },
    { label: 'xG leader · Serie A', value: 'V. Osimhen — 22.4 xG' },
    { label: 'Clean sheets · Bundesliga', value: 'M. Neuer — 16 CS' },
    { label: 'Pass accuracy · Ligue 1', value: 'Vitinha — 93.1%' },
    { label: 'Duels won · Premier League', value: 'D. Rice — 6.8 / 90' },
  ],
  leaders: [
    { rank: 1, name: 'Erling Haaland', team: 'Manchester City', value: '27', avatar: null },
    { rank: 2, name: 'Kylian Mbappé', team: 'Real Madrid', value: '24', avatar: null },
    { rank: 3, name: 'Harry Kane', team: 'Bayern Munich', value: '23', avatar: null },
    { rank: 4, name: 'Victor Osimhen', team: 'Napoli', value: '21', avatar: null },
    { rank: 5, name: 'Bukayo Saka', team: 'Arsenal', value: '18', avatar: null },
  ],
  chart: {
    labels: ['Haaland', 'Mbappé', 'Kane', 'Osimhen', 'Saka', 'Bellingham'],
    goals: [27, 24, 23, 21, 18, 17],
    assists: [5, 9, 6, 4, 11, 14],
  },
  players: [
    { id: 1, name: 'Erling Haaland', team: 'Manchester City', position: 'Attacker', nationality: 'Norway', photo: null },
    { id: 2, name: 'Kylian Mbappé', team: 'Real Madrid', position: 'Attacker', nationality: 'France', photo: null },
    { id: 3, name: 'Jude Bellingham', team: 'Real Madrid', position: 'Midfielder', nationality: 'England', photo: null },
  ],
};
