const economyService = require('../services/economyService');

async function getWallet(req, res, next) {
  try {
    const wallet = await economyService.getWallet(req.user.userId);
    res.json({ wallet });
  } catch (err) {
    next(err);
  }
}

async function getTransactions(req, res, next) {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const pageSize = parseInt(req.query.pageSize || req.query.limit, 10) || 20;
    const data = await economyService.getTransactions(req.user.userId, { page, pageSize });
    res.json(data);
  } catch (err) {
    next(err);
  }
}

module.exports = { getWallet, getTransactions };
