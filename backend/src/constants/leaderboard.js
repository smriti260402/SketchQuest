const CATEGORIES = ['XP', 'LEVEL', 'COINS', 'ACCURACY'];
const MIN_GAMES_FOR_ACCURACY = 10;
const TOP_LIMIT = 100;

const RANK_BADGES = [
  { id: 'legend', label: 'Legend', minRank: 1, maxRank: 1, icon: '👑' },
  { id: 'elite', label: 'Elite Player', minRank: 2, maxRank: 10, icon: '⚡' },
  { id: 'top10', label: 'Top 10', minRank: 1, maxRank: 10, icon: '🥇' },
  { id: 'top50', label: 'Top 50', minRank: 1, maxRank: 50, icon: '🏅' },
  { id: 'top100', label: 'Top 100', minRank: 1, maxRank: 100, icon: '🎖️' },
];

function getBadgesForRank(rank) {
  if (!rank || rank <= 0) return [];
  const badges = [];
  if (rank === 1) badges.push(RANK_BADGES.find((b) => b.id === 'legend'));
  if (rank <= 10) badges.push(RANK_BADGES.find((b) => b.id === 'elite'));
  if (rank <= 10) badges.push(RANK_BADGES.find((b) => b.id === 'top10'));
  if (rank <= 50) badges.push(RANK_BADGES.find((b) => b.id === 'top50'));
  if (rank <= 100) badges.push(RANK_BADGES.find((b) => b.id === 'top100'));
  return [...new Map(badges.filter(Boolean).map((b) => [b.id, b])).values()];
}

module.exports = {
  CATEGORIES,
  MIN_GAMES_FOR_ACCURACY,
  TOP_LIMIT,
  RANK_BADGES,
  getBadgesForRank,
};
