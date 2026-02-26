const { requestPayout } = require('../services/payoutService');

async function createPayout(req, res, next) {
  try {
    const payout = await requestPayout(req.user.sub, req.validatedBody.amount);
    return res.status(201).json(payout);
  } catch (err) {
    return next(err);
  }
}

module.exports = { createPayout };
