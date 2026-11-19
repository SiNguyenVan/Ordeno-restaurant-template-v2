const { verifyToken } = require('../utils/auth.util');
const accountRepository = require('../repositories/account.repository');
const { USER_STATUS } = require('../constants/enums');

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization || req.headers.Authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Please log in to access this resource.',
    });
  }

  const token = authHeader.slice(7).trim();
  const decoded = verifyToken(token);
  if (!decoded || !decoded.id) {
    return res.status(401).json({
      success: false,
      message: 'Session has expired or token is invalid. Please log in again.',
    });
  }

  const repo = accountRepository.findById ? accountRepository : accountRepository.AccountRepository;
  const user = repo.findById(decoded.id);

  // isActive chỉ nhận true hoặc USER_STATUS.ACTIVE (1)
  const isActive = Boolean(user && (user.is_active === true || user.is_active === USER_STATUS.ACTIVE));

  if (!user || !isActive) {
    return res.status(403).json({
      success: false,
      message: 'Account does not exist or has been deactivated.',
    });
  }

  req.user = user;
  req.auth = decoded;
  next();
};

authMiddleware.authMiddleware = authMiddleware;
authMiddleware.authenticateToken = authMiddleware;

module.exports = authMiddleware;
