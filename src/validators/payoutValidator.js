const { z } = require('zod');

const createPayoutSchema = z.object({
  amount: z.number().positive()
});

module.exports = { createPayoutSchema };
