const { describe, it } = require('node:test');
const assert = require('node:assert');
const { evaluate, wordsMatch, getMatchType } = require('../modules/evaluation');
const {
  calculateTimeBonus,
  calculateHintBonus,
  calculateEvaluationScore,
} = require('../modules/evaluation/scoring');
const { recommendDifficulty, skillTierFromAccuracy } = require('../modules/difficulty');
const { selectChallenge } = require('../modules/difficulty/challengeSelector');

describe('evaluation engine', () => {
  it('passes exact word match with sufficient confidence', () => {
    const result = evaluate({
      expectedWord: 'bicycle',
      predictedWord: 'bicycle',
      confidence: 0.88,
      difficulty: 'intermediate',
      timeTaken: 30,
      timeLimit: 90,
      hintsUsed: 0,
    });
    assert.strictEqual(result.passed, true);
    assert.strictEqual(result.matchedBy, 'exact');
    assert.ok(result.score > 0);
  });

  it('passes synonym match', () => {
    const result = evaluate({
      expectedWord: 'bicycle',
      predictedWord: 'bike',
      confidence: 0.88,
      difficulty: 'beginner',
      timeTaken: 20,
      timeLimit: 120,
      hintsUsed: 0,
    });
    assert.strictEqual(result.passed, true);
    assert.strictEqual(result.matchedBy, 'synonym');
  });

  it('fails when confidence below threshold', () => {
    const result = evaluate({
      expectedWord: 'bicycle',
      predictedWord: 'bicycle',
      confidence: 0.55,
      difficulty: 'intermediate',
      timeTaken: 30,
      timeLimit: 90,
      hintsUsed: 0,
    });
    assert.strictEqual(result.passed, false);
    assert.strictEqual(result.score, 0);
  });

  it('matches television and tv', () => {
    assert.strictEqual(getMatchType('television', 'tv'), 'synonym');
    assert.strictEqual(wordsMatch('sofa', 'couch'), true);
  });
});

describe('evaluation scoring', () => {
  it('calculates time bonus tiers', () => {
    assert.strictEqual(calculateTimeBonus(10), 200);
    assert.strictEqual(calculateTimeBonus(30), 150);
    assert.strictEqual(calculateTimeBonus(50), 100);
    assert.strictEqual(calculateTimeBonus(70), 50);
    assert.strictEqual(calculateTimeBonus(90), 0);
  });

  it('calculates hint bonus tiers', () => {
    assert.strictEqual(calculateHintBonus(0), 100);
    assert.strictEqual(calculateHintBonus(1), 50);
    assert.strictEqual(calculateHintBonus(2), 0);
  });

  it('produces final score example', () => {
    const scores = calculateEvaluationScore({
      confidence: 0.88,
      timeTaken: 36,
      timeLimit: 90,
      hintsUsed: 0,
      passed: true,
    });
    assert.strictEqual(scores.recognitionScore, 880);
    assert.strictEqual(scores.timeBonus, 150);
    assert.strictEqual(scores.hintBonus, 100);
    assert.strictEqual(scores.finalScore, 1130);
  });
});

describe('difficulty engine', () => {
  it('assigns skill tiers from accuracy', () => {
    assert.strictEqual(skillTierFromAccuracy(50), 'beginner');
    assert.strictEqual(skillTierFromAccuracy(65), 'intermediate');
    assert.strictEqual(skillTierFromAccuracy(80), 'advanced');
    assert.strictEqual(skillTierFromAccuracy(92), 'expert');
  });

  it('increases difficulty for strong players', () => {
    const result = recommendDifficulty({
      playerLevel: 50,
      averageAccuracy: 88,
      winRate: 0.85,
      averageHintsUsed: 0.5,
      averageCompletionTime: 35,
      currentDifficulty: 'intermediate',
    });
    assert.ok(['advanced', 'expert'].includes(result.recommendedDifficulty));
    assert.ok(result.skillScore > 50);
  });

  it('decreases difficulty for struggling players', () => {
    const result = recommendDifficulty({
      playerLevel: 50,
      averageAccuracy: 45,
      winRate: 0.3,
      averageHintsUsed: 3,
      averageCompletionTime: 80,
      currentDifficulty: 'intermediate',
    });
    assert.strictEqual(result.recommendedDifficulty, 'beginner');
  });

  it('selects challenge avoiding completed words', () => {
    const challenge = selectChallenge({
      difficulty: 'beginner',
      completedWords: ['apple', 'fish', 'tree'],
      failedWords: [],
      excludeWords: [],
    });
    assert.ok(challenge.word);
    assert.ok(!['apple', 'fish', 'tree'].includes(challenge.word));
    assert.strictEqual(challenge.difficulty, 'beginner');
  });
});
