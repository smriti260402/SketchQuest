import api from './api';

export async function fetchWorlds() {
  const { data } = await api.get('/worlds');
  return data.worlds;
}

export async function fetchWorld(worldId) {
  const { data } = await api.get(`/worlds/${worldId}`);
  return data.world;
}

export async function fetchProgress() {
  const { data } = await api.get('/worlds/progress');
  return data;
}

export async function fetchContinueAdventure() {
  const { data } = await api.get('/worlds/continue');
  return data;
}
