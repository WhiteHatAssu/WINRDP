const dotenv = require('dotenv');

dotenv.config();

module.exports = {
  port: Number(process.env.PORT || 3000),
  jwtSecret: process.env.JWT_SECRET || 'change-me',
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || 'change-me-refresh',
  accessTokenTtl: process.env.JWT_ACCESS_TTL || '15m',
  refreshTokenTtl: process.env.JWT_REFRESH_TTL || '7d',
  razorpayKeyId: process.env.RAZORPAY_KEY_ID || '',
  razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET || '',
  webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || '',
  reserveDays: Number(process.env.RESERVE_DAYS || 7),
  defaultPlatformFeeBps: Number(process.env.DEFAULT_PLATFORM_FEE_BPS || 500),
  defaultReserveBps: Number(process.env.DEFAULT_RESERVE_BPS || 4000),
  redisUrl: process.env.REDIS_URL || 'redis://127.0.0.1:6379'
};
