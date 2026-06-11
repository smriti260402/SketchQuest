import api from './api';
import { getRefreshToken } from '../utils/storage';

export async function register(payload) {
  const { data } = await api.post('/auth/register', payload);
  return data;
}

export async function login(credentials) {
  const { data } = await api.post('/auth/login', credentials);
  return data;
}

export async function logout() {
  const refreshToken = getRefreshToken();
  const { data } = await api.post('/auth/logout', { refreshToken });
  return data;
}

export async function refresh(refreshToken) {
  const { data } = await api.post('/auth/refresh', { refreshToken });
  return data;
}

export async function fetchMe() {
  const { data } = await api.get('/auth/me');
  return data;
}

export async function forgotPassword(email) {
  const { data } = await api.post('/auth/forgot-password', { email });
  return data;
}

export async function resetPassword(payload) {
  const { data } = await api.post('/auth/reset-password', payload);
  return data;
}

export async function getGoogleOAuthConfig() {
  const { data } = await api.get('/auth/google');
  return data;
}

export async function loginWithGoogle() {
  const { data } = await api.post('/auth/google');
  return data;
}
