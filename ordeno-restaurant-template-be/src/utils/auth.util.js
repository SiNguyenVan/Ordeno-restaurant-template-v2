const crypto = require('crypto');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'ordeno_luxury_secret_jwt_key_2026';

// Chuỗi số thuần như "86400" trong env sẽ bị jsonwebtoken hiểu nhầm là 86400ms (~86 giây).
// Chuyển sang Number(86400) để jsonwebtoken hiểu đúng là 86400 giây (24 giờ).
function parseExpiresIn(rawValue) {
  if (!rawValue) return '24h';
  const trimmed = String(rawValue).trim();
  if (/^\d+$/.test(trimmed)) {
    return Number(trimmed);
  }
  return trimmed;
}

const JWT_EXPIRES_IN = parseExpiresIn(process.env.JWT_EXPIRES_IN);

/**
 * Hash a plain password using PBKDF2 with a random salt
 * Format: "salt:hash"
 */
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, salt, 10000, 64, 'sha512').toString('hex');
  return `${salt}:${hash}`;
}

/**
 * Verify a plain password against the stored hash (PBKDF2 or SHA-256 fallback)
 */
function verifyPassword(password, storedHash) {
  if (!storedHash || typeof storedHash !== 'string') return false;

  // Hỗ trợ kiểm tra SHA-256 fallback nếu dữ liệu seed dùng sha256 không có dấu hai chấm
  if (!storedHash.includes(':')) {
    const sha = crypto.createHash('sha256').update(password).digest('hex');
    return storedHash === sha;
  }

  try {
    const [salt, originalHash] = storedHash.split(':');
    const verifyHash = crypto.pbkdf2Sync(password, salt, 10000, 64, 'sha512').toString('hex');
    const originalBuf = Buffer.from(originalHash, 'hex');
    const verifyBuf = Buffer.from(verifyHash, 'hex');
    if (originalBuf.length !== verifyBuf.length) return false;
    return crypto.timingSafeEqual(originalBuf, verifyBuf);
  } catch (err) {
    return false;
  }
}

/**
 * Generate a JWT token using jsonwebtoken (HS256)
 */
function generateToken(payload) {
  return jwt.sign(payload, JWT_SECRET, {
    algorithm: 'HS256',
    expiresIn: JWT_EXPIRES_IN,
  });
}

/**
 * Verify and decode a JWT token
 */
function verifyToken(token) {
  if (!token || typeof token !== 'string') return null;

  try {
    return jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    return null;
  }
}

module.exports = {
  hashPassword,
  verifyPassword,
  generateToken,
  verifyToken,
};
