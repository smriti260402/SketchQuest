const { getMatchType, wordsMatch } = require('./synonyms/matcher');
const {
  getPassThreshold,
  calculateEvaluationScore,
} = require('./scoring');
const { generateFeedback } = require('./feedback');

function evaluate({
  expectedWord,
  predictedWord,
  confidence,
  difficulty,
  timeTaken = 0,
  timeLimit = 90,
  hintsUsed = 0,
  topPredictions = [],
  aiClient = null,
}) {
  const matchType = getMatchType(expectedWord, predictedWord);
  const wordMatch = matchType !== 'none';
  const threshold = getPassThreshold(difficulty);

  const scores = calculateEvaluationScore({
    confidence,
    timeTaken,
    timeLimit,
    hintsUsed,
    passed: false,
  });

  const passed = wordMatch && scores.confidencePct >= threshold;

  const finalScores = calculateEvaluationScore({
    confidence,
    timeTaken,
    timeLimit,
    hintsUsed,
    passed,
  });

  return {
    passed,
    score: finalScores.finalScore,
    matchedBy: matchType === 'exact' ? 'exact' : matchType === 'synonym' ? 'synonym' : null,
    wordMatch,
    threshold,
    confidence: finalScores.confidencePct,
    recognitionScore: finalScores.recognitionScore,
    timeBonus: finalScores.timeBonus,
    hintBonus: finalScores.hintBonus,
    scoreBreakdown: {
      recognitionScore: finalScores.recognitionScore,
      timeBonus: finalScores.timeBonus,
      hintBonus: finalScores.hintBonus,
      finalScore: finalScores.finalScore,
    },
    async getFeedback() {
      return generateFeedback({
        passed,
        expectedWord,
        predictedWord,
        topPredictions,
        aiClient,
      });
    },
  };
}

module.exports = {
  evaluate,
  wordsMatch,
  getMatchType,
  getPassThreshold,
  calculateEvaluationScore,
  generateFeedback,
};
