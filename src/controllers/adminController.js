const prisma = require('../config/prisma');

async function listUsers(req, res, next) {
  try {
    const users = await prisma.user.findMany({ take: 100, orderBy: { createdAt: 'desc' } });
    return res.json(users);
  } catch (err) { return next(err); }
}

async function suspendUser(req, res, next) {
  try {
    const user = await prisma.user.update({ where: { id: req.params.userId }, data: { status: 'SUSPENDED' } });
    return res.json(user);
  } catch (err) { return next(err); }
}

async function freezeWithdrawals(req, res, next) {
  try {
    const user = await prisma.user.update({ where: { id: req.params.userId }, data: { isWithdrawFrozen: true } });
    return res.json(user);
  } catch (err) { return next(err); }
}

async function updateSetting(req, res, next) {
  try {
    const setting = await prisma.platformSetting.upsert({
      where: { key: req.body.key },
      update: { value: String(req.body.value) },
      create: { key: req.body.key, value: String(req.body.value) }
    });
    return res.json(setting);
  } catch (err) { return next(err); }
}

async function searchTransactions(req, res, next) {
  try {
    const { paymentId, email, phone } = req.query;
    const transactions = await prisma.transaction.findMany({
      where: {
        OR: [
          paymentId ? { gatewayPaymentId: String(paymentId) } : undefined,
          email ? { order: { customerEmail: String(email) } } : undefined,
          phone ? { order: { customerPhone: String(phone) } } : undefined
        ].filter(Boolean)
      },
      include: { order: true }
    });
    return res.json(transactions);
  } catch (err) { return next(err); }
}

async function forceRefund(req, res, next) {
  try {
    const { transactionId, reason } = req.body;
    const txn = await prisma.transaction.findUnique({ where: { id: transactionId } });
    if (!txn) return res.status(404).json({ error: 'Transaction not found' });

    const refund = await prisma.refund.create({
      data: { userId: txn.userId, transactionId: txn.id, amount: txn.amount, reason, status: 'SUCCESS' }
    });
    return res.status(201).json(refund);
  } catch (err) { return next(err); }
}

async function riskDashboard(req, res, next) {
  try {
    const flags = await prisma.riskFlag.findMany({ where: { isResolved: false }, orderBy: { createdAt: 'desc' } });
    return res.json(flags);
  } catch (err) { return next(err); }
}

async function analytics(req, res, next) {
  try {
    const [gmv, revenue, dailyVolume] = await Promise.all([
      prisma.transaction.aggregate({ where: { status: 'SUCCESS' }, _sum: { amount: true } }),
      prisma.ledgerEntry.aggregate({ where: { purpose: 'PLATFORM_FEE' }, _sum: { amount: true } }),
      prisma.transaction.groupBy({ by: ['createdAt'], _sum: { amount: true } })
    ]);

    return res.json({
      gmv: Number(gmv._sum.amount || 0),
      revenue: Number(revenue._sum.amount || 0),
      dailyVolume
    });
  } catch (err) { return next(err); }
}

module.exports = {
  listUsers,
  suspendUser,
  freezeWithdrawals,
  updateSetting,
  searchTransactions,
  forceRefund,
  riskDashboard,
  analytics
};
