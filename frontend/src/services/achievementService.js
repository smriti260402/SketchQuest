import api from './api';

export async function fetchUserAchievements() {
  const { data } = await api.get('/achievements/user');
  return data.achievements;
}

export async function fetchProgress() {
  const { data } = await api.get('/achievements/progress');
  return data;
}

export async function claimAchievement(achievementId) {
  const { data } = await api.post(`/achievements/claim/${achievementId}`);
  return data;
}
