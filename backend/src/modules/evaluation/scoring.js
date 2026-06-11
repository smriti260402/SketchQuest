const PASS_THRESHOLDS = {
  beginner: 60,
  easy: 60,
  intermediate: 75,
  medium: 75,
  advanced: 85,
  hard: 85,
  expert: 90,
};

function getPassThreshold(difficulty) {
  return PASS_THRESHOLDS[(difficulty || '').toLowerCase()] ?? 75;
}

function normalizeConfidence(confidence) {
  if (confidence <= 1) return Math.round(confidence * 100);
  return Math.round(confidence);
}

function calculateRecognitionScore(confidencePct) {
  return Math.round((confidencePct / 100) * 1000);
}

function calculateTimeBonus(timeUsedPct) {
  if (timeUsedPct <= 20) return 200;
  if (timeUsedPct <= 40) return 150;
  if (timeUsedPct <= 60) return 100;
  if (timeUsedPct <= 80) return 50;
  return 0;
}

function calculateHintBonus(hintsUsed) {
  if (!hintsUsed || hintsUsed === 0) return 100;
  if (hintsUsed === 1) return 50;
  return 0;
}

function calculateEvaluationScore({
  confidence,
  timeTaken,
  timeLimit,
  hintsUsed,
  passed,
}) {
  const confidencePct = normalizeConfidence(confidence);
  const recognitionScore = calculateRecognitionScore(confidencePct);
  const timeUsedPct = timeLimit > 0 ? (timeTaken / timeLimit) * 100 : 100;
  const timeBonus = calculateTimeBonus(timeUsedPct);
  const hintBonus = calculateHintBonus(hintsUsed);

  const finalScore = passed ? recognitionScore + timeBonus + hintBonus : 0;

  return {
    confidencePct,
    recognitionScore,
    timeBonus,
    hintBonus,
    finalScore,
    timeUsedPct: Math.round(timeUsedPct),
  };
}

module.exports = {
  PASS_THRESHOLDS,
  getPassThreshold,
  normalizeConfidence,
  calculateRecognitionScore,
  calculateTimeBonus,
  calculateHintBonus,
  calculateEvaluationScore,
};
