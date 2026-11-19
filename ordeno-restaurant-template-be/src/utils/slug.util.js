const slugifyLib = require('slugify');

/**
 * Tự động tạo slug chuẩn từ tên tiếng Việt sử dụng thư viện slugify
 */
function slugify(text) {
  if (!text || typeof text !== 'string') return '';
  return slugifyLib(text, {
    lower: true,
    strict: true,
    locale: 'vi',
    trim: true,
  });
}

module.exports = {
  slugify,
};
