const geoip = require('geoip-lite');
const Visitor = require('../models/Visitor');

const PRIVATE_IP_REGEX = /^(10\.|172\.(1[6-9]|2\d|3[0-1])\.|192\.168\.|127\.)/;

const visitorLogger = async (req, res, next) => {
  // req.ip respects Express's `trust proxy` setting (see app.js)
  let ip = req.headers['cf-connecting-ip'] // Cloudflare, if you use it
    || req.ip
    || (req.headers['x-forwarded-for'] || '').split(',')[0].trim()
    || req.socket.remoteAddress
    || 'unknown';

  // Normalize IPv6-mapped IPv4
  if (ip.startsWith('::ffff:')) {
    ip = ip.substring(7);
  }

  const isLocal = ip === '::1' || PRIVATE_IP_REGEX.test(ip);

  try {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    // Dedup per IP + path + day (change back to just { ip } if you want
    // strictly one row per visitor per day regardless of page)
    const existingVisitor = await Visitor.findOne({
      ip,
      path: req.originalUrl,
      timestamp: { $gte: startOfToday }
    });

    if (!existingVisitor) {
      const geo = !isLocal ? geoip.lookup(ip) : null;

      await Visitor.create({
        ip,
        country: geo ? geo.country : (isLocal ? 'Local' : 'Unknown'),
        city: geo ? geo.city : (isLocal ? 'Local' : 'Unknown'),
        region: geo ? geo.region : 'Unknown',
        path: req.originalUrl,
        method: req.method,
        userAgent: req.headers['user-agent'],
        referer: req.headers['referer'] || ''
      });
    }
  } catch (err) {
    console.error('Visitor logging error:', err);
  }

  next();
};

module.exports = visitorLogger;