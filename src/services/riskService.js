const prisma = require('../config/prisma');

async function evaluatePaymentRisk(tx, userId, amount) {
  const now = new Date();
  const tenSecondsAgo = new Date(now.getTime() - 10 * 1000);

  const count = await tx.transaction.count({
    where: { userId, createdAt: { gte: tenSecondsAgo }, status: 'SUCCESS' }
  });

  if (count >= 5) {
    await tx.riskFlag.create({
      data: { userId, type: 'HIGH_VELOCITY', details: { countWindow: '10s', count } }
    });
  }

  const historical = await tx.transaction.count({ where: { userId, status: 'SUCCESS' } });
  if (historical === 0 && Number(amount) > 20000) {
    await tx.riskFlag.create({
      data: { userId, type: 'HIGH_FIRST_PAYMENT', details: { amount: Number(amount) } }
    });
  }

  const refundCount = await tx.refund.count({ where: { userId, status: 'SUCCESS' } });
  if (historical > 4 && refundCount / historical > 0.4) {
    await tx.riskFlag.create({
      data: { userId, type: 'HIGH_REFUND_RATIO', details: { historical, refundCount } }
    });
  }
}

module.exports = { evaluatePaymentRisk };
