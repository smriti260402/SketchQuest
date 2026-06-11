const { describe, it } = require('node:test');
const assert = require('node:assert');
const { compareResults, pickWinner } = require('../services/friendChallengeService');
const { CHALLENGE_REWARDS } = require('../constants/social');

describe('challenge scoring', () => {
  it('higher score wins', () => {
    const a = { score: 870, accuracy: 80, timeTaken: 60 };
    const b = { score: 840, accuracy: 90, timeTaken: 30 };
    assert.ok(compareResults(a, b) < 0);
    assert.strictEqual(pickWinner(a, b, 'user-a', 'user-b'), 'user-a');
  });

  it('tie on score uses accuracy', () => {
    const a = { score: 800, accuracy: 85, timeTaken: 60 };
    const b = { score: 800, accuracy: 90, timeTaken: 120 };
    assert.ok(compareResults(a, b) > 0);
    assert.strictEqual(pickWinner(a, b, 'user-a', 'user-b'), 'user-b');
  });

  it('tie on score and accuracy uses fastest time', () => {
    const a = { score: 800, accuracy: 85, timeTaken: 40 };
    const b = { score: 800, accuracy: 85, timeTaken: 60 };
    assert.ok(compareResults(a, b) < 0);
    assert.strictEqual(pickWinner(a, b, 'user-a', 'user-b'), 'user-a');
  });

  it('full tie returns null winner', () => {
    const a = { score: 800, accuracy: 85, timeTaken: 60 };
    const b = { score: 800, accuracy: 85, timeTaken: 60 };
    assert.strictEqual(compareResults(a, b), 0);
    assert.strictEqual(pickWinner(a, b, 'user-a', 'user-b'), null);
  });
});

describe('challenge rewards', () => {
  it('winner gets coins and xp', () => {
    assert.strictEqual(CHALLENGE_REWARDS.winner.coins, 100);
    assert.strictEqual(CHALLENGE_REWARDS.winner.xp, 50);
  });

  it('loser gets participation xp', () => {
    assert.strictEqual(CHALLENGE_REWARDS.loser.xp, 25);
    assert.strictEqual(CHALLENGE_REWARDS.loser.coins, 0);
  });
});
