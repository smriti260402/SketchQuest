import api from './api';

export async function fetchDashboard() {
  const { data } = await api.get('/admin/dashboard');
  return data;
}

export async function fetchAnalytics() {
  const { data } = await api.get('/admin/analytics');
  return data;
}

export async function fetchAiAnalytics() {
  const { data } = await api.get('/admin/analytics/ai');
  return data;
}

export async function fetchRetention() {
  const { data } = await api.get('/admin/analytics/retention');
  return data;
}

export async function fetchSystemHealth() {
  const { data } = await api.get('/admin/system-health');
  return data;
}

export async function fetchProductionChecklist() {
  const { data } = await api.get('/admin/production-checklist');
  return data;
}

export async function fetchUsers(params = {}) {
  const { data } = await api.get('/admin/users', { params });
  return data;
}

export async function fetchUser(userId) {
  const { data } = await api.get(`/admin/users/${userId}`);
  return data;
}

export async function suspendUser(userId) {
  const { data } = await api.post(`/admin/users/${userId}/suspend`);
  return data;
}

export async function reactivateUser(userId) {
  const { data } = await api.post(`/admin/users/${userId}/reactivate`);
  return data;
}

export async function deleteUser(userId) {
  const { data } = await api.delete(`/admin/users/${userId}`);
  return data;
}

export async function fetchChallenges(params = {}) {
  const { data } = await api.get('/admin/challenges', { params });
  return data;
}

export async function createChallenge(payload) {
  const { data } = await api.post('/admin/challenges', payload);
  return data;
}

export async function updateChallenge(id, payload) {
  const { data } = await api.put(`/admin/challenges/${id}`, payload);
  return data;
}

export async function disableChallenge(id) {
  const { data } = await api.post(`/admin/challenges/${id}/disable`);
  return data;
}

export async function deleteChallenge(id) {
  const { data } = await api.delete(`/admin/challenges/${id}`);
  return data;
}

export async function fetchLevels(params = {}) {
  const { data } = await api.get('/admin/levels', { params });
  return data;
}

export async function fetchWorlds() {
  const { data } = await api.get('/admin/worlds');
  return data;
}

export async function updateLevel(id, payload) {
  const { data } = await api.put(`/admin/levels/${id}`, payload);
  return data;
}

export async function fetchConfigs() {
  const { data } = await api.get('/admin/configs');
  return data;
}

export async function updateConfig(key, value) {
  const { data } = await api.put(`/admin/configs/${key}`, { value });
  return data;
}

export function getReportUrl(type, format = 'csv') {
  const base = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
  return `${base}/admin/reports/export?type=${type}&format=${format}`;
}
