import api from './api';

export async function fetchLevels() {
  const { data } = await api.get('/game/levels');
  return data.levels;
}

export async function fetchChallenge(levelId) {
  const { data } = await api.get(`/game/challenge/${levelId}`);
  return data;
}

export async function startSession(levelId) {
  const { data } = await api.post('/game/start', { levelId });
  return data;
}

export async function submitDrawing(payload) {
  const { data } = await api.post('/game/submit', payload);
  return data;
}

export async function reportTimeout(payload) {
  const { data } = await api.post('/game/timeout', payload);
  return data;
}

export async function fetchGameStats() {
  const { data } = await api.get('/game/stats');
  return data;
}

export async function generateChallenge(levelId) {
  const { data } = await api.post('/game/challenge', { levelId });
  return data;
}

export async function fetchAiAdmin() {
  const { data } = await api.get('/game/ai/admin');
  return data;
}

export async function fetchRecognitionAdmin() {
  const { data } = await api.get('/game/recognition/admin');
  return data;
}

export async function fetchDifficultyRecommendation() {
  const { data } = await api.get('/difficulty/recommendation');
  return data;
}

export async function fetchNextChallenge() {
  const { data } = await api.get('/challenges/next');
  return data;
}

export async function fetchAdaptiveAdmin() {
  const { data } = await api.get('/difficulty/admin');
  return data;
}
