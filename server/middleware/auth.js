const jwt = require('jsonwebtoken');
const User = require('../models/User');

const requireAuth = async (req, res, next) => {
  try {
    let token = null;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.query && req.query.token) {
      // Query token fallback for direct browser download / preview links
      token = req.query.token;
    }

    if (!token) {
      return res.status(401).json({ message: 'Authentication required. Please sign in.' });
    }

    const JWT_SECRET = process.env.JWT_SECRET || 'dev_jwt_secret_must_change_in_production_32chars!';
    let decoded;
    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch (jwtError) {
      if (jwtError.name === 'TokenExpiredError') {
        return res.status(401).json({ message: 'Session expired. Please sign in again.' });
      }
      return res.status(401).json({ message: 'Invalid authentication token.' });
    }

    // Verify user still exists in database and is active.
    // Transient DB/network errors must return 503 (never 401) so temporary outages don't log users out.
    let user;
    try {
      user = await User.findById(decoded.id).lean();
    } catch (dbError) {
      console.warn('[requireAuth] Transient database error:', dbError.message);
      return res.status(503).json({ message: 'Service temporarily unavailable. Please try again.' });
    }
    if (!user) {
      return res.status(401).json({ message: 'User account no longer exists.' });
    }

    if (user.isActive === false) {
      return res.status(403).json({ message: 'Account has been deactivated. Please contact support.' });
    }

    const currentTokenVersion = user.tokenVersion || 0;
    if (currentTokenVersion > 0 && decoded.tokenVersion !== currentTokenVersion) {
      return res.status(401).json({ message: 'Session invalidated. Please sign in again.' });
    }

    req.user = {
      id: user._id.toString(),
      _id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      isVerified: user.isVerified,
    };

    next();
  } catch (error) {
    console.error('[requireAuth] Unexpected error:', error);
    return res.status(500).json({ message: 'Authentication check failed due to a server error.' });
  }
};

const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied: Administrator privileges required.' });
  }
  next();
};

module.exports = { requireAuth, requireAdmin };
