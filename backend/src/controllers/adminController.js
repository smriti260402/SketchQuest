const analytics = require('../modules/analytics');
const adminUserService = require('../services/adminUserService');
const adminChallengeService = require('../services/adminChallengeService');
const adminLevelService = require('../services/adminLevelService');
const adminConfigService = require('../services/adminConfigService');
const adminReportService = require('../services/adminReportService');
const monitoringService = require('../services/monitoringService');
const healthService = require('../services/healthService');

async function dashboard(req, res, next) {
  try {
    res.json(await analytics.getDashboard());
  } catch (err) {
    next(err);
  }
}

async function analyticsOverview(req, res, next) {
  try {
    res.json(await analytics.getFullAnalytics());
  } catch (err) {
    next(err);
  }
}

async function aiAnalytics(req, res, next) {
  try {
    res.json(await analytics.getAiAnalytics());
  } catch (err) {
    next(err);
  }
}

async function retentionAnalytics(req, res, next) {
  try {
    res.json(await analytics.getRetentionAnalytics());
  } catch (err) {
    next(err);
  }
}

async function listUsers(req, res, next) {
  try {
    const { search, status, page, limit } = req.query;
    res.json(await adminUserService.listUsers({
      search,
      status,
      page: Number(page) || 1,
      limit: Number(limit) || 20,
    }));
  } catch (err) {
    next(err);
  }
}

async function getUser(req, res, next) {
  try {
    res.json(await adminUserService.getUserDetail(req.params.userId));
  } catch (err) {
    next(err);
  }
}

async function suspendUser(req, res, next) {
  try {
    res.json(await adminUserService.suspendUser(req.params.userId));
  } catch (err) {
    next(err);
  }
}

async function reactivateUser(req, res, next) {
  try {
    res.json(await adminUserService.reactivateUser(req.params.userId));
  } catch (err) {
    next(err);
  }
}

async function deleteUser(req, res, next) {
  try {
    res.json(await adminUserService.deleteUser(req.params.userId, req.user.userId));
  } catch (err) {
    next(err);
  }
}

async function listChallenges(req, res, next) {
  try {
    const { difficulty, status, page, limit } = req.query;
    res.json(await adminChallengeService.listChallenges({
      difficulty,
      status,
      page: Number(page) || 1,
      limit: Number(limit) || 20,
    }));
  } catch (err) {
    next(err);
  }
}

async function createChallenge(req, res, next) {
  try {
    res.status(201).json(await adminChallengeService.createChallenge(req.body));
  } catch (err) {
    next(err);
  }
}

async function updateChallenge(req, res, next) {
  try {
    res.json(await adminChallengeService.updateChallenge(req.params.id, req.body));
  } catch (err) {
    next(err);
  }
}

async function disableChallenge(req, res, next) {
  try {
    res.json(await adminChallengeService.disableChallenge(req.params.id));
  } catch (err) {
    next(err);
  }
}

async function deleteChallenge(req, res, next) {
  try {
    res.json(await adminChallengeService.deleteChallenge(req.params.id));
  } catch (err) {
    next(err);
  }
}

async function listLevels(req, res, next) {
  try {
    const { worldId, page, limit } = req.query;
    res.json(await adminLevelService.listLevels({
      worldId,
      page: Number(page) || 1,
      limit: Number(limit) || 40,
    }));
  } catch (err) {
    next(err);
  }
}

async function listWorlds(req, res, next) {
  try {
    res.json(await adminLevelService.listWorlds());
  } catch (err) {
    next(err);
  }
}

async function updateLevel(req, res, next) {
  try {
    res.json(await adminLevelService.updateLevel(req.params.id, req.body));
  } catch (err) {
    next(err);
  }
}

async function listConfigs(req, res, next) {
  try {
    res.json(await adminConfigService.listConfigs());
  } catch (err) {
    next(err);
  }
}

async function updateConfig(req, res, next) {
  try {
    const { value } = req.body;
    res.json(await adminConfigService.updateConfig(req.params.key, value));
  } catch (err) {
    next(err);
  }
}

async function exportReport(req, res, next) {
  try {
    const { type = 'users', format = 'csv' } = req.query;
    const report = await adminReportService.exportReport(type, format);
    res.setHeader('Content-Type', report.contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${report.filename}"`);
    res.send(report.content);
  } catch (err) {
    next(err);
  }
}

async function systemHealth(req, res, next) {
  try {
    res.json(await monitoringService.getSystemHealth());
  } catch (err) {
    next(err);
  }
}

async function productionChecklist(req, res, next) {
  try {
    res.json(await healthService.getProductionChecklist());
  } catch (err) {
    next(err);
  }
}

module.exports = {
  dashboard,
  analyticsOverview,
  aiAnalytics,
  retentionAnalytics,
  systemHealth,
  productionChecklist,
  listUsers,
  getUser,
  suspendUser,
  reactivateUser,
  deleteUser,
  listChallenges,
  createChallenge,
  updateChallenge,
  disableChallenge,
  deleteChallenge,
  listLevels,
  listWorlds,
  updateLevel,
  listConfigs,
  updateConfig,
  exportReport,
};
