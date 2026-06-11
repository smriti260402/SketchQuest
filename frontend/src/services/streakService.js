import api from './api';

export async function fetchStreak() {
  const { data } = await api.get('/streak');
  return data;
}

export async function fetchStreakRewards() {
  const { data } = await api.get('/streak/rewards');
  return data;
}

export async function claimStreakReward(milestone) {
  const { data } = await api.post('/streak/claim', { milestone });
  return data;
}
