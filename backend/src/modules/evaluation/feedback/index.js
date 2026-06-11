const SUCCESS_MESSAGES = [
  'Excellent sketch! The AI recognized your drawing instantly.',
  'Great use of object details — clear and confident!',
  'Outstanding work! Your drawing was unmistakable.',
  'Perfect recognition! You nailed the key shapes.',
];

const FAILURE_TEMPLATES = {
  bicycle: 'Try making the wheels more distinct and add pedals.',
  motorcycle: 'Your drawing looked similar to a motorcycle. Emphasize pedals and a thinner frame.',
  car: 'Add clearer wheel shapes and a recognizable body outline.',
  tree: 'Focus on the trunk and branching structure.',
  house: 'Try adding a roof triangle and door rectangle.',
  default: 'Try emphasizing features unique to the target object.',
};

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateSuccessFeedback() {
  return pickRandom(SUCCESS_MESSAGES);
}

function generateFailureFeedback(expectedWord, predictedWord, topPredictions = []) {
  const key = (predictedWord || '').toLowerCase();
  if (FAILURE_TEMPLATES[key]) {
    return `Your drawing looked similar to a ${predictedWord}. ${FAILURE_TEMPLATES[key]}`;
  }
  if (FAILURE_TEMPLATES[expectedWord?.toLowerCase()]) {
    return FAILURE_TEMPLATES[expectedWord.toLowerCase()];
  }
  const alt = topPredictions.find((p) => p.label !== expectedWord);
  if (alt) {
    return `Your sketch resembled ${alt.label} (${Math.round(alt.confidence * 100)}%). ${FAILURE_TEMPLATES.default}`;
  }
  return `Your sketch resembled ${predictedWord || 'something else'}. ${FAILURE_TEMPLATES.default}`;
}

async function generateFeedback({ passed, expectedWord, predictedWord, topPredictions, aiClient }) {
  if (passed) {
    return generateSuccessFeedback();
  }
  if (aiClient) {
    try {
      const result = await aiClient.generateFeedback({
        expectedWord,
        predictedWord,
        confidence: topPredictions?.[0]?.confidence ?? 0.5,
      });
      if (result?.feedback) return result.feedback;
    } catch {
      // fall through to local templates
    }
  }
  return generateFailureFeedback(expectedWord, predictedWord, topPredictions);
}

module.exports = {
  generateSuccessFeedback,
  generateFailureFeedback,
  generateFeedback,
};
