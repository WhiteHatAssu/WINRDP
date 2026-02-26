const prisma = require('../config/prisma');
const env = require('../config/env');

async function getSetting(key, fallback) {
  const setting = await prisma.platformSetting.findUnique({ where: { key } });
  return setting ? setting.value : fallback;
}

async function getFeeConfig(user) {
  const globalFee = Number(await getSetting('platform_fee_bps', String(env.defaultPlatformFeeBps)));
  const reserveBps = Number(await getSetting('reserve_bps', String(env.defaultReserveBps)));
  const feeBps = user.feeBpsOverride ?? globalFee;
  return { feeBps, reserveBps };
}

module.exports = { getSetting, getFeeConfig };
