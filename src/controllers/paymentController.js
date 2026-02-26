const { createPaymentLink, createOrder } = require('../services/paymentService');

async function createLink(req, res, next) {
  try {
    const link = await createPaymentLink(req.user.sub, req.validatedBody);
    return res.status(201).json(link);
  } catch (err) {
    return next(err);
  }
}

async function newOrder(req, res, next) {
  try {
    const order = await createOrder(req.user.sub, req.validatedBody);
    return res.status(201).json(order);
  } catch (err) {
    return next(err);
  }
}

module.exports = { createLink, newOrder };
