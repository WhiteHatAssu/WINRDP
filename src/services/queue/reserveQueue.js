const { Queue, Worker } = require('bullmq');
const redis = require('../../config/redis');
const prisma = require('../../config/prisma');
const { addEntry } = require('../ledgerService');

const reserveQueue = new Queue('reserve-release', { connection: redis });

async function enqueueReserveRelease(reserveId, releaseAt) {
  const delay = Math.max(new Date(releaseAt).getTime() - Date.now(), 0);
  await reserveQueue.add('release', { reserveId }, { delay, jobId: `reserve:${reserveId}` });
}

function startReserveWorker() {
  return new Worker('reserve-release', async (job) => {
    await prisma.$transaction(async (tx) => {
      const reserve = await tx.reserve.findUnique({ where: { id: job.data.reserveId } });
      if (!reserve || reserve.releasedAt) return;

      await addEntry(tx, {
        userId: reserve.userId,
        direction: 'CREDIT',
        purpose: 'RESERVE_RELEASE',
        amount: reserve.amount,
        referenceId: reserve.transactionId
      });

      await tx.reserve.update({ where: { id: reserve.id }, data: { releasedAt: new Date() } });
    });
  }, { connection: redis });
}

module.exports = { enqueueReserveRelease, startReserveWorker };
