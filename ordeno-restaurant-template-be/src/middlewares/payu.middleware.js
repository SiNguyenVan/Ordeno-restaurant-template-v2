const express = require('express');
const crypto = require('crypto');

const rawBodyParser = express.json({
  verify: (req, res, buf) => {
    req.rawBody = buf.toString('utf8');
  },
});

const verifySignature = (req) => {
  const secondKey = process.env.PAYU_SECOND_KEY;
  const signatureHeader =
    req.headers['openpayu-signature'] || req.headers['x-openpayu-signature'];

  if (!signatureHeader || !secondKey) {
    return false;
  }

  const params = {};
  signatureHeader.split(';').forEach((part) => {
    const [k, v] = part.trim().split('=');
    if (k && v) {
      params[k.trim().toLowerCase()] = v.trim();
    }
  });

  const signatureValue = params.signature;
  if (!signatureValue) {
    return false;
  }

  const rawAlgorithm = (params.algorithm || 'MD5').toUpperCase().replace('-', '');
  const hashAlgorithm = rawAlgorithm === 'MD5' ? 'md5' : 'sha256';
  const rawBody =
    typeof req.rawBody === 'string'
      ? req.rawBody
      : JSON.stringify(req.body || {});

  const expected = crypto
    .createHash(hashAlgorithm)
    .update(rawBody + secondKey, 'utf8')
    .digest('hex');

  const a = Buffer.from(expected.toLowerCase(), 'utf8');
  const b = Buffer.from(signatureValue.toLowerCase(), 'utf8');

  return a.length === b.length && crypto.timingSafeEqual(a, b);
};

const verifyOrder = (req, res, next) => {
  rawBodyParser(req, res, (err) => {
    if (err) {
      return next(err);
    }

    if (!verifySignature(req)) {
      return res.status(401).json({
        success: false,
        message: 'Nieprawidłowy podpis PayU',
      });
    }

    next();
  });
};

module.exports = {
  rawBodyParser,
  verifySignature,
  verifyOrder,
};
