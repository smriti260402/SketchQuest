import api from './api';

const categoryEndpoints = {
  xp: '/leaderboards/xp',
  level: '/leaderboards/level',
  coins: '/leaderboards/coins',
  accuracy: '/leaderboards/accuracy',
};

export async function fetchLeaderboard(category) {
  const { data } = await api.get(categoryEndpoints[category]);
  return data;
}

export async function fetchFriendsLeaderboard(category) {
  const { data } = await api.get(`/leaderboards/friends/${category}`);
  return data;
}

export async function fetchWeekly() {
  const { data } = await api.get('/leaderboards/weekly');
  return data;
}

export async function fetchMonthly() {
  const { data } = await api.get('/leaderboards/monthly');
  return data;
}

export async function fetchMyRanks() {
  const { data } = await api.get('/leaderboards/me');
  return data;
}

export async function fetchWidget() {
  const { data } = await api.get('/leaderboards/widget');
  return data;
}

export async function fetchRankHistory() {
  const { data } = await api.get('/leaderboards/rank-history');
  return data.history;
}

export async function searchPlayer(q) {
  const { data } = await api.get('/leaderboards/search', { params: { q } });
  return data.result;
}

export async function fetchPlayerProfile(userId) {
  const { data } = await api.get(`/leaderboards/player/${userId}`);
  return data.profile;
}

export async function fetchHallOfFame() {
  const { data } = await api.get('/leaderboards/hall-of-fame');
  return data.records;
}
