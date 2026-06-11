const { describe, it, before, after } = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const app = require('../index');

describe('health endpoints', () => {
  it('GET /api/health returns service status', async () => {
    const res = await request(app).get('/api/health');
    assert.ok([200, 503].includes(res.status));
    assert.ok(res.body.status);
    assert.ok(res.body.database);
    assert.ok(res.body.redis);
    assert.ok(res.body.aiService);
  });

  it('GET /api/health/ready checks database', async () => {
    const res = await request(app).get('/api/health/ready');
    assert.ok([200, 503].includes(res.status));
    assert.ok(res.body.status);
  });
});
