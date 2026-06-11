const { randomUUID } = require('crypto');
const { getPool } = require('./challengePools');

const FAILED_WORD_COOLDOWN_DAYS = 3;

function isCooldownExpired(failedAt) {
  if (!failedAt) return true;
  const cutoff = Date.now() - FAILED_WORD_COOLDOWN_DAYS * 24 * 60 * 60 * 1000;
  return new Date(failedAt).getTime() < cutoff;
}

function selectChallenge({
  difficulty,
  completedWords = [],
  failedWords = [],
  failedWordTimestamps = {},
  excludeWords = [],
}) {
  const exclude = new Set([
    ...completedWords,
    ...excludeWords,
  ].map((w) => w.toLowerCase()));

  const pool = getPool(difficulty);
  const available = pool.filter((w) => !exclude.has(w.toLowerCase()));

  const retryCandidates = failedWords.filter((w) => {
    const key = w.toLowerCase();
    if (exclude.has(key)) return false;
    return isCooldownExpired(failedWordTimestamps[key]);
  });

  let word;
  let reason = 'player_progression';

  if (retryCandidates.length && Math.random() < 0.35) {
    word = retryCandidates[Math.floor(Math.random() * retryCandidates.length)];
    reason = 'retry_failed_word';
  } else {
    const candidates = available.length ? available : pool.filter((w) => !excludeWords.map((x) => x.toLowerCase()).includes(w.toLowerCase()));
    word = candidates[Math.floor(Math.random() * (candidates.length || pool.length))] || pool[0];
  }

  return {
    challengeId: randomUUID(),
    word,
    difficulty,
    reason,
    clue: `Draw this ${difficulty} object — the AI is watching closely!`,
    hint1: 'Start with the most recognizable silhouette.',
    hint2: 'Add distinctive details that set this object apart.',
    hint3: `Think about shapes related to "${word}".`,
    source: 'adaptive',
  };
}

module.exports = { selectChallenge, FAILED_WORD_COOLDOWN_DAYS };
