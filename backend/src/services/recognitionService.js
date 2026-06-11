const prisma = require('../utils/prisma');
const recognitionClient = require('../utils/recognitionClient');
const { evaluateLocally } = require('../constants/recognition');
const { evaluate: evaluateDrawing } = require('../modules/evaluation');
const aiClient = require('../utils/aiClient');

async function evaluateSubmission({
  userId,
  image,
  expectedWord,
  difficulty,
  levelId,
  sessionId,
  timeTaken = 0,
  timeLimit = 90,
  hintsUsed = 0,
}) {
  let raw;
  try {
    if (image) {
      raw = await recognitionClient.evaluateDrawing({
        image,
        expectedWord,
        difficulty: difficulty || 'medium',
      });
      if (raw.success === false) {
        throw new Error('Recognition service returned failure');
      }
    } else {
      throw new Error('No image provided');
    }
  } catch {
    raw = evaluateLocally(expectedWord, difficulty);
  }

  const evaluation = evaluateDrawing({
    expectedWord,
    predictedWord: raw.prediction,
    confidence: raw.confidence,
    difficulty,
    timeTaken,
    timeLimit,
    hintsUsed,
    topPredictions: raw.topPredictions || [],
    aiClient,
  });

  const submission = await prisma.drawingSubmission.create({
    data: {
      userId,
      levelId: levelId || null,
      sessionId: sessionId || null,
      expectedWord,
      prediction: raw.prediction,
      confidence: raw.confidence,
      passed: evaluation.passed,
      score: evaluation.score,
      topPredictions: raw.topPredictions || [],
      source: raw.source || 'cnn',
    },
  });

  const feedback = await evaluation.getFeedback();

  return {
    prediction: raw.prediction,
    confidence: evaluation.confidence,
    passed: evaluation.passed,
    score: evaluation.score,
    matchedBy: evaluation.matchedBy,
    recognitionScore: evaluation.recognitionScore,
    timeBonus: evaluation.timeBonus,
    hintBonus: evaluation.hintBonus,
    scoreBreakdown: evaluation.scoreBreakdown,
    topPredictions: raw.topPredictions || [],
    source: submission.source,
    submissionId: submission.id,
    feedback,
  };
}

async function getRecognitionAnalytics() {
  const total = await prisma.drawingSubmission.count();
  const passed = await prisma.drawingSubmission.count({ where: { passed: true } });
  const avgConf = await prisma.drawingSubmission.aggregate({ _avg: { confidence: true } });

  const byWord = await prisma.drawingSubmission.groupBy({
    by: ['expectedWord'],
    _count: { id: true },
    _avg: { confidence: true },
    orderBy: { _count: { id: 'desc' } },
    take: 15,
  });

  const failedWords = await prisma.drawingSubmission.groupBy({
    by: ['expectedWord'],
    where: { passed: false },
    _count: { id: true },
    orderBy: { _count: { id: 'desc' } },
    take: 10,
  });

  const predictions = await prisma.drawingSubmission.groupBy({
    by: ['prediction'],
    _count: { id: true },
    orderBy: { _count: { id: 'desc' } },
    take: 15,
  });

  const recent = await prisma.drawingSubmission.findMany({
    orderBy: { createdAt: 'desc' },
    take: 30,
    include: { user: { select: { username: true } } },
  });

  let modelStatus = { model_loaded: false };
  try {
    modelStatus = await recognitionClient.getModelStatus();
  } catch {
    modelStatus = { model_loaded: false, error: 'service unavailable' };
  }

  return {
    totalSubmissions: total,
    passRate: total > 0 ? Math.round((passed / total) * 100) : 0,
    averageConfidence: Math.round((avgConf._avg.confidence ?? 0) * 100),
    mostAttemptedWords: byWord.map((w) => ({
      word: w.expectedWord,
      count: w._count.id,
      avgConfidence: Math.round((w._avg.confidence ?? 0) * 100),
    })),
    mostFailedWords: failedWords.map((w) => ({
      word: w.expectedWord,
      failures: w._count.id,
    })),
    predictionDistribution: predictions.map((p) => ({
      prediction: p.prediction,
      count: p._count.id,
    })),
    recentSubmissions: recent,
    modelStatus,
  };
}

module.exports = { evaluateSubmission, getRecognitionAnalytics };
