const RECOGNITION_URL = process.env.RECOGNITION_SERVICE_URL || 'http://localhost:8001';

async function post(path, body) {
  const res = await fetch(`${RECOGNITION_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = new Error(`Recognition service error: ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

async function get(path) {
  const res = await fetch(`${RECOGNITION_URL}${path}`);
  if (!res.ok) throw new Error(`Recognition service error: ${res.status}`);
  return res.json();
}

async function evaluateDrawing({ image, expectedWord, difficulty }) {
  return post('/api/evaluate', { image, expectedWord, difficulty });
}

async function predictDrawing({ image, expectedWord }) {
  return post('/api/predict', { image, expectedWord });
}

async function getModelStatus() {
  return get('/api/model/status');
}

async function getHealth() {
  return get('/health');
}

module.exports = {
  evaluateDrawing,
  predictDrawing,
  getModelStatus,
  getHealth,
};
