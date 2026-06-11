const prisma = require('../utils/prisma');
const authMiddleware = require('./auth');

function adminMiddleware(req, res, next) {
  authMiddleware(req, res, async () => {
    try {
      const user = await prisma.user.findUnique({
        where: { id: req.user.userId },
        select: { role: true, status: true },
      });

      if (!user || user.role !== 'ADMIN') {
        return res.status(403).json({ error: 'Admin access required' });
      }
      if (user.status === 'SUSPENDED') {
        return res.status(403).json({ error: 'Account suspended' });
      }

      req.user.role = user.role;
      req.admin = true;
      next();
    } catch (err) {
      next(err);
    }
  });
}

module.exports = adminMiddleware;
