const prisma = require('../utils/prisma');

function toCsv(rows, columns) {
  const header = columns.join(',');
  const lines = rows.map((row) =>
    columns.map((col) => {
      const val = row[col] ?? '';
      const str = String(val).replace(/"/g, '""');
      return `"${str}"`;
    }).join(',')
  );
  return [header, ...lines].join('\n');
}

async function generateReport(type) {
  switch (type) {
    case 'users': {
      const users = await prisma.user.findMany({
        select: {
          id: true,
          username: true,
          email: true,
          playerLevel: true,
          xp: true,
          coins: true,
          diamonds: true,
          status: true,
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
      });
      return {
        filename: 'users-report',
        columns: ['id', 'username', 'email', 'playerLevel', 'xp', 'coins', 'diamonds', 'status', 'createdAt'],
        rows: users,
      };
    }
    case 'gameplay': {
      const sessions = await prisma.gameSession.findMany({
        where: { result: { in: ['PASSED', 'FAILED'] } },
        select: {
          id: true,
          userId: true,
          word: true,
          score: true,
          result: true,
          timeTaken: true,
          hintsUsed: true,
          startedAt: true,
        },
        orderBy: { startedAt: 'desc' },
        take: 1000,
      });
      return {
        filename: 'gameplay-report',
        columns: ['id', 'userId', 'word', 'score', 'result', 'timeTaken', 'hintsUsed', 'startedAt'],
        rows: sessions,
      };
    }
    case 'economy': {
      const txs = await prisma.rewardTransaction.findMany({
        select: {
          id: true,
          userId: true,
          rewardType: true,
          amount: true,
          source: true,
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
        take: 1000,
      });
      return {
        filename: 'economy-report',
        columns: ['id', 'userId', 'rewardType', 'amount', 'source', 'createdAt'],
        rows: txs,
      };
    }
    case 'challenges': {
      const challenges = await prisma.challengeTemplate.findMany({
        orderBy: { createdAt: 'desc' },
      });
      return {
        filename: 'challenges-report',
        columns: ['id', 'word', 'difficulty', 'category', 'status', 'createdAt'],
        rows: challenges,
      };
    }
    case 'ai': {
      const subs = await prisma.drawingSubmission.findMany({
        select: {
          id: true,
          userId: true,
          expectedWord: true,
          prediction: true,
          confidence: true,
          passed: true,
          score: true,
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
        take: 1000,
      });
      return {
        filename: 'ai-recognition-report',
        columns: ['id', 'userId', 'expectedWord', 'prediction', 'confidence', 'passed', 'score', 'createdAt'],
        rows: subs,
      };
    }
    default: {
      const err = new Error('Invalid report type');
      err.status = 400;
      throw err;
    }
  }
}

async function exportReport(type, format = 'csv') {
  const report = await generateReport(type);
  const csv = toCsv(report.rows, report.columns);
  const ext = format === 'xlsx' ? 'xlsx' : 'csv';
  const bom = format === 'xlsx' ? '\uFEFF' : '';
  return {
    content: bom + csv,
    filename: `${report.filename}.${ext}`,
    contentType:
      format === 'xlsx'
        ? 'application/vnd.ms-excel'
        : 'text/csv',
  };
}

module.exports = { exportReport, generateReport, toCsv };
