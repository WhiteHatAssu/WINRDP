const prisma = require('../config/prisma');
const env = require('../config/env');
const { getGateway } = require('./gatewayFactory');
const { addEntry } = require('./ledgerService');
const { getFeeConfig } = require('./settingsService');
const { enqueueReserveRelease } = require('./queue/reserveQueue');

async function createPaymentLink(userId, payload) {
  return prisma.paymentLink.create({
    data: {
      userId,
      title: payload.title,
      amount: payload.amount,
      slug: payload.slug
    }
  });
}

async function createOrder(userId, payload) {
  const link = await prisma.paymentLink.findFirst({
    where: { id: payload.paymentLinkId, userId, isActive: true }
  });
  if (!link) throw new Error('Payment link not found');

  const gateway = getGateway(payload.gateway);
  const gatewayOrder = await gateway.createOrder({
    amount: link.amount,
    currency: link.currency,
    receipt: `order_${Date.now()}`
  });

  return prisma.order.create({
    data: {
      userId,
      paymentLinkId: link.id,
      customerEmail: payload.customerEmail,
      customerPhone: payload.customerPhone,
      amount: link.amount,
      currency: link.currency,
      gateway: payload.gateway,
      gatewayOrderId: gatewayOrder.id
    }
  });
}

async function processSuccessfulPayment({ gateway, payload, rawPayload, idempotencyKey }) {
  const gatewayPaymentId = payload.payload.payment.entity.id;
  const gatewayOrderId = payload.payload.payment.entity.order_id;

  return prisma.$transaction(async (tx) => {
    const existing = await tx.transaction.findUnique({ where: { idempotencyKey } });
    if (existing) return existing;

    const order = await tx.order.findFirst({ where: { gatewayOrderId } });
    if (!order) throw new Error('Order not found');

    if (order.status === 'PAID') return { alreadyProcessed: true, orderId: order.id };

    const user = await tx.user.findUnique({ where: { id: order.userId } });
    const lifetime = await tx.transaction.aggregate({
      where: { userId: order.userId, status: 'SUCCESS' },
      _sum: { amount: true }
    });

    if (user.kycLevel === 'LEVEL_0' && Number(lifetime._sum.amount || 0) + Number(order.amount) > 50000) {
      throw new Error('KYC required: lifetime limit exceeded');
    }

    const config = await getFeeConfig(user);
    const gross = Number(order.amount);
    const platformFee = (gross * config.feeBps) / 10000;
    const reserveAmount = (gross * config.reserveBps) / 10000;
    const creatorNet = gross - platformFee;

    const transaction = await tx.transaction.create({
      data: {
        userId: order.userId,
        orderId: order.id,
        gateway,
        gatewayPaymentId,
        amount: order.amount,
        status: 'SUCCESS',
        rawWebhookPayload: rawPayload,
        idempotencyKey
      }
    });

    await tx.order.update({ where: { id: order.id }, data: { status: 'PAID' } });

    await addEntry(tx, { userId: order.userId, direction: 'CREDIT', purpose: 'PAYMENT', amount: creatorNet, referenceId: transaction.id });
    await addEntry(tx, { userId: order.userId, direction: 'DEBIT', purpose: 'PLATFORM_FEE', amount: platformFee, referenceId: transaction.id });
    await addEntry(tx, { userId: order.userId, direction: 'DEBIT', purpose: 'RESERVE_HOLD', amount: reserveAmount, referenceId: transaction.id });

    const reserve = await tx.reserve.create({
      data: {
        userId: order.userId,
        transactionId: transaction.id,
        amount: reserveAmount,
        releaseAt: new Date(Date.now() + env.reserveDays * 24 * 60 * 60 * 1000)
      }
    });

    await enqueueReserveRelease(reserve.id, reserve.releaseAt);

    return transaction;
  });
}

module.exports = { createPaymentLink, createOrder, processSuccessfulPayment };
