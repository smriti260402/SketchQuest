import api from './api';

export async function purchaseHint(sessionId, hintType) {
  const { data } = await api.post('/hints/purchase', { sessionId, hintType });
  return data;
}

export async function revealLetter(sessionId) {
  const { data } = await api.post('/hints/reveal-letter', { sessionId });
  return data;
}

export async function fetchHintStats() {
  const { data } = await api.get('/hints/stats');
  return data.stats;
}
