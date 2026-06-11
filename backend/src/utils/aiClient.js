const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

async function post(path, body) {
  const res = await fetch(`${AI_SERVICE_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = new Error(`AI service error: ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

async function get(path) {
  const res = await fetch(`${AI_SERVICE_URL}${path}`);
  if (!res.ok) throw new Error(`AI service error: ${res.status}`);
  return res.json();
}

async function generateChallenge(payload) {
  return post('/api/challenge/generate', payload);
}

async function recommendDifficulty(payload) {
  return post('/api/challenge/difficulty', payload);
}

async function generateFeedback(payload) {
  return post('/api/challenge/feedback', payload);
}

async function getAdminStats() {
  return get('/api/challenge/admin/stats');
}

module.exports = {
  generateChallenge,
  recommendDifficulty,
  generateFeedback,
  getAdminStats,
};
