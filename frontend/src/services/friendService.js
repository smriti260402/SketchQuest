import api from './api';

export async function fetchFriends() {
  const { data } = await api.get('/friends');
  return data.friends;
}

export async function searchUsers(q) {
  const { data } = await api.get('/friends/search', { params: { q } });
  return data.users;
}

export async function sendFriendRequest(receiverId) {
  const { data } = await api.post('/friends/request', { receiverId });
  return data;
}

export async function fetchRequests() {
  const { data } = await api.get('/friends/requests');
  return data.requests;
}

export async function acceptRequest(requestId) {
  const { data } = await api.post('/friends/request/accept', { requestId });
  return data;
}

export async function rejectRequest(requestId) {
  const { data } = await api.post('/friends/request/reject', { requestId });
  return data;
}

export async function removeFriend(friendId) {
  const { data } = await api.delete('/friends/remove', { data: { friendId } });
  return data;
}

export async function fetchFriendProfile(userId) {
  const { data } = await api.get(`/friends/profile/${userId}`);
  return data.profile;
}

export async function fetchSocialStats() {
  const { data } = await api.get('/friends/stats');
  return data;
}

export async function fetchActivity() {
  const { data } = await api.get('/friends/activity');
  return data.activity;
}

export async function fetchNotifications() {
  const { data } = await api.get('/friends/notifications');
  return data;
}

export async function createChallenge(opponentId, levelId) {
  const { data } = await api.post('/friends/challenge/create', { opponentId, levelId });
  return data;
}

export async function acceptChallenge(challengeId) {
  const { data } = await api.post('/friends/challenge/accept', { challengeId });
  return data;
}

export async function declineChallenge(challengeId) {
  const { data } = await api.post('/friends/challenge/decline', { challengeId });
  return data;
}

export async function fetchChallenge(challengeId) {
  const { data } = await api.get(`/friends/challenge/${challengeId}`);
  return data.challenge;
}

export async function startChallengePlay(challengeId) {
  const { data } = await api.post(`/friends/challenge/${challengeId}/start`);
  return data;
}

export async function submitChallenge(challengeId, payload) {
  const { data } = await api.post(`/friends/challenge/${challengeId}/submit`, payload);
  return data;
}

export async function fetchChallengeHistory() {
  const { data } = await api.get('/friends/challenge/history');
  return data.history;
}

export async function fetchActiveChallenges() {
  const { data } = await api.get('/friends/challenge/active');
  return data.challenges;
}
