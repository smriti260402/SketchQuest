const { synonymsData, wordsMatch, getMatchType } = require('../modules/evaluation/synonyms/matcher');
const { getPassThreshold } = require('../modules/evaluation/scoring');

function normalize(word) {
  return (word || '').trim().toLowerCase();
}

function evaluateLocally(expectedWord, difficulty) {
  const threshold = getPassThreshold(difficulty);
  const confidencePct = Math.floor(Math.random() * 20) + threshold - 5;
  const clamped = Math.min(99, Math.max(40, confidencePct));
  const passed = clamped >= threshold;
  const prediction = passed
    ? expectedWord
    : ['tree', 'house', 'car', 'star'][Math.floor(Math.random() * 4)];
  return {
    prediction,
    confidence: clamped / 100,
    confidencePct: clamped,
    passed: passed && wordsMatch(expectedWord, prediction),
    score: Math.round((clamped / 100) * 1000),
    topPredictions: [{ label: prediction, confidence: clamped / 100 }],
    source: 'fallback',
    success: true,
  };
}

module.exports = {
  SYNONYMS: synonymsData,
  wordsMatch,
  getMatchType,
  getPassThreshold,
  evaluateLocally,
};
