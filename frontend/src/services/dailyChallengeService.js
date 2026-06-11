import api from './api';

export async function fetchToday() {
  const { data } = await api.get('/daily-challenge/today');
  return data;
}

export async function startChallenge() {
  const { data } = await api.post('/daily-challenge/start');
  return data;
}

export async function completeChallenge(payload) {
  const { data } = await api.post('/daily-challenge/complete', payload);
  return data;
}

export async function claimReward() {
  const { data } = await api.post('/daily-challenge/claim-reward');
  return data;
}

export async function fetchHistory(limit = 30) {
  const { data } = await api.get('/daily-challenge/history', { params: { limit } });
  return data.history;
}
