import api from './api';

export async function updateProfile(payload) {
  const { data } = await api.patch('/users/me', payload);
  return data;
}

export async function completeOnboarding(payload) {
  const { data } = await api.post('/users/me/onboarding', payload);
  return data;
}

export async function fetchSettings() {
  const { data } = await api.get('/users/me/settings');
  return data.settings;
}

export async function updateSettings(payload) {
  const { data } = await api.patch('/users/me/settings', payload);
  return data.settings;
}

export async function changePassword(payload) {
  const { data } = await api.post('/users/me/change-password', payload);
  return data;
}

export async function deleteAccount(password) {
  const { data } = await api.delete('/users/me', { data: { password } });
  return data;
}

export async function fetchAvatars() {
  const { data } = await api.get('/users/avatars');
  return data.avatars;
}
