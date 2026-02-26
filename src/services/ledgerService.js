const prisma = require('../config/prisma');

async function addEntry(tx, { userId, direction, purpose, amount, referenceId }) {
  return tx.ledgerEntry.create({
    data: {
      userId,
      direction,
      purpose,
      amount,
      referenceId
    }
  });
}

async function getBalanceBreakdown(userId) {
  const rows = await prisma.ledgerEntry.groupBy({
    by: ['direction', 'purpose'],
    where: { userId },
    _sum: { amount: true }
  });

  let credits = 0;
  let debits = 0;
  let reserveHeld = 0;

  for (const row of rows) {
    const amount = Number(row._sum.amount || 0);
    if (row.direction === 'CREDIT') credits += amount;
    if (row.direction === 'DEBIT') debits += amount;
    if (row.purpose === 'RESERVE_HOLD' && row.direction === 'DEBIT') reserveHeld += amount;
    if (row.purpose === 'RESERVE_RELEASE' && row.direction === 'CREDIT') reserveHeld -= amount;
  }

  return {
    total: credits - debits,
    withdrawable: credits - debits - Math.max(reserveHeld, 0),
    reserveHeld: Math.max(reserveHeld, 0)
  };
}

module.exports = { addEntry, getBalanceBreakdown };
