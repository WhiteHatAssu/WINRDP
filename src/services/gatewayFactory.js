const razorpay = require('./gateways/razorpay');

const gateways = {
  razorpay
};

function getGateway(name) {
  const gateway = gateways[name];
  if (!gateway) throw new Error(`Unsupported gateway: ${name}`);
  return gateway;
}

module.exports = { getGateway };
