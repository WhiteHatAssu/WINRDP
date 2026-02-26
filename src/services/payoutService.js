const prisma = require('../config/prisma');
const { getBalanceBreakdown, addEntry } = require('./ledgerService');
const { enqueuePayout } = require('./queue/payoutQueue');

async function requestPayout(userId, amount) {
  return prisma.$transaction(async (tx) => {
    const user = await tx.user.findUnique({ where: { id: userId } });
    if (!user) throw new Error('User not found');
    if (user.status !== 'ACTIVE') throw new Error('User suspended');
    if (user.isWithdrawFrozen) throw new Error('Withdrawals are frozen');
    if (user.kycLevel !== 'LEVEL_1') throw new Error('KYC level not sufficient');

    const balance = await getBalanceBreakdown(userId);
    if (amount > balance.withdrawable) throw new Error('Insufficient withdrawable balance');

    const payout = await tx.payout.create({ data: { userId, amount, status: 'CREATED' } });

    await addEntry(tx, {
      userId,
      direction: 'DEBIT',
      purpose: 'WITHDRAWAL',
      amount,
      referenceId: payout.id
    });

    await enqueuePayout(payout.id);
    return payout;
  });
}

module.exports = { requestPayout };
