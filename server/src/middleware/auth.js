import { verifyToken } from '../lib/jwt.js';

export function authMiddleware(requiredRole) {
  return (req, res, next) => {
    try {
      const header = req.headers.authorization || '';
      const token = header.startsWith('Bearer ') ? header.slice(7) : null;
      if (!token) {
        return res.status(401).json({ error: 'Authentication required' });
      }
      const payload = verifyToken(token);
      req.user = { id: payload.sub, role: payload.role };
      if (requiredRole && req.user.role !== requiredRole) {
        return res.status(403).json({ error: 'Forbidden' });
      }
      next();
    } catch {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
  };
}
