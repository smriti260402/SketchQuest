const { describe, it } = require('node:test');
const assert = require('node:assert');
const { pickFallback, POOLS } = require('../constants/fallbackChallenges');
const cache = require('../services/cacheService');

describe('fallback challenges', () => {
  it('generates valid challenge structure', () => {
    const c = pickFallback('intermediate', ['bicycle']);
    assert.ok(c.word);
    assert.ok(c.clue);
    assert.ok(c.hint1 && c.hint2 && c.hint3);
    assert.notStrictEqual(c.word, 'bicycle');
  });

  it('has word pools for all tiers', () => {
    assert.ok(POOLS.beginner.length >= 10);
    assert.ok(POOLS.intermediate.length >= 10);
    assert.ok(POOLS.advanced.length >= 10);
    assert.ok(POOLS.expert.length >= 10);
  });
});

describe('challenge cache', () => {
  it('stores and retrieves within TTL', async () => {
    const key = 'challenge:test-user:level-1';
    await cache.set(key, { word: 'apple' }, 60000);
    const val = await cache.get(key);
    assert.strictEqual(val.word, 'apple');
    await cache.del(key);
  });

  it('builds cache key format', () => {
    assert.strictEqual(cache.challengeKey('u1', 'l2'), 'challenge:u1:l2');
  });
});
