const { Queue, Worker } = require('bullmq');
const redis = require('../../config/redis');
const prisma = require('../../config/prisma');

const payoutQueue = new Queue('payout-processing', { connection: redis });

async function enqueuePayout(payoutId) {
  await payoutQueue.add('process', { payoutId }, { jobId: `payout:${payoutId}` });
}

function startPayoutWorker() {
  return new Worker('payout-processing', async (job) => {
    await prisma.payout.update({ where: { id: job.data.payoutId }, data: { status: 'PROCESSING' } });
    await new Promise((resolve) => setTimeout(resolve, 2000));
    await prisma.payout.update({
      where: { id: job.data.payoutId },
      data: { status: 'COMPLETED', bankReference: `BANK-${Date.now()}` }
    });
  }, { connection: redis });
}

module.exports = { enqueuePayout, startPayoutWorker };
