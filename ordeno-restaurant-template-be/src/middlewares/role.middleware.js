const { USER_ROLE } = require('../constants/enums');

// Hiện hệ thống chỉ có 2 role ADMIN và SUPER_ADMIN và cả 2 đều có toàn quyền truy cập mọi tài nguyên
const FULL_ACCESS_ROLES = Object.freeze([USER_ROLE.ADMIN, USER_ROLE.SUPER_ADMIN]);

const roleMiddleware = (...allowedRoles) => {
  // Gom phẳng mảng để hỗ trợ cả roleMiddleware('ADMIN', 'SUPER_ADMIN') và roleMiddleware(['ADMIN', 'SUPER_ADMIN'])
  const roles = allowedRoles.flat();

  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
    }

    const userRole = req.user.role || req.auth?.role;

    // Cả ADMIN và SUPER_ADMIN đều có toàn quyền truy cập mọi tài nguyên
    if (FULL_ACCESS_ROLES.includes(userRole)) {
      return next();
    }

    if (roles.length === 0 || !roles.includes(userRole)) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to perform this action.',
      });
    }

    next();
  };
};

roleMiddleware.roleMiddleware = roleMiddleware;
roleMiddleware.requireRoles = roleMiddleware;

module.exports = roleMiddleware;
