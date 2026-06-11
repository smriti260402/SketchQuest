const ROLES = {
  PLAYER: 'USER',
  ADMIN: 'ADMIN',
};

function authorize(...allowedRoles) {
  const normalized = allowedRoles.map((r) => (r === 'PLAYER' ? ROLES.PLAYER : r));

  return (req, res, next) => {
    if (!req.user?.userId) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const role = req.user.role || ROLES.PLAYER;
    if (!normalized.includes(role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    next();
  };
}

module.exports = { authorize, ROLES };
