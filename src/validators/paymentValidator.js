const { z } = require('zod');

const createLinkSchema = z.object({
  title: z.string().min(3),
  amount: z.number().positive(),
  slug: z.string().min(3)
});

const createOrderSchema = z.object({
  paymentLinkId: z.string().min(8),
  customerEmail: z.string().email(),
  customerPhone: z.string().optional(),
  gateway: z.string().default('razorpay')
});

module.exports = { createLinkSchema, createOrderSchema };
