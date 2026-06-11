const { describe, it } = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const app = require('../index');

async function concurrentHealthChecks(count) {
  const started = Date.now();
  const results = await Promise.all(
    Array.from({ length: count }, () => request(app).get('/api/health'))
  );
  const elapsed = Date.now() - started;
  const failures = results.filter((r) => ![200, 503].includes(r.status)).length;
  return { elapsed, failures, count: results.length };
}

describe('load testing', () => {
  it('handles 100 concurrent health requests', async () => {
    const { elapsed, failures, count } = await concurrentHealthChecks(100);
    assert.strictEqual(count, 100);
    assert.strictEqual(failures, 0);
    assert.ok(elapsed < 30000, `100 requests took ${elapsed}ms`);
  });

  it('handles 500 concurrent health requests', async () => {
    const { elapsed, failures, count } = await concurrentHealthChecks(500);
    assert.strictEqual(count, 500);
    assert.ok(failures / count < 0.05, `failure rate ${failures / count}`);
    assert.ok(elapsed < 60000, `500 requests took ${elapsed}ms`);
  });
});
