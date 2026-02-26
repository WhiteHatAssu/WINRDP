const crypto = require('crypto');
const { getGateway } = require('../services/gatewayFactory');
const { processSuccessfulPayment } = require('../services/paymentService');
const prisma = require('../config/prisma');
const { evaluatePaymentRisk } = require('../services/riskService');

async function razorpayWebhook(req, res, next) {
  try {
    const rawBody = req.body;
    const signature = req.headers['x-razorpay-signature'];
    const gateway = getGateway('razorpay');

    if (!gateway.verifyWebhookSignature(rawBody, signature)) {
      return res.status(401).json({ error: 'Invalid webhook signature' });
    }

    const payload = JSON.parse(rawBody.toString());
    if (payload.event !== 'payment.captured') return res.json({ ok: true, ignored: true });

    const paymentId = payload.payload.payment.entity.id;
    const idempotencyKey = crypto.createHash('sha256').update(`rzp:${paymentId}`).digest('hex');

    const transaction = await processSuccessfulPayment({
      gateway: 'razorpay',
      payload,
      rawPayload: payload,
      idempotencyKey
    });

    if (transaction.userId) {
      await prisma.$transaction((tx) => evaluatePaymentRisk(tx, transaction.userId, transaction.amount));
    }

    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
}

module.exports = { razorpayWebhook };
