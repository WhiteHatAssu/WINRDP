const crypto = require('crypto');
const Razorpay = require('razorpay');
const env = require('../../config/env');

const razorpay = new Razorpay({
  key_id: env.razorpayKeyId,
  key_secret: env.razorpayKeySecret
});

async function createOrder({ amount, currency, receipt }) {
  return razorpay.orders.create({ amount: Math.round(Number(amount) * 100), currency, receipt });
}

function verifyWebhookSignature(rawBody, signature) {
  const computed = crypto.createHmac('sha256', env.webhookSecret).update(rawBody).digest('hex');
  return computed === signature;
}

module.exports = {
  name: 'razorpay',
  createOrder,
  verifyWebhookSignature
};
