const router = require('express').Router();
const { requireAuth } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const { createLinkSchema, createOrderSchema } = require('../validators/paymentValidator');
const { createLink, newOrder } = require('../controllers/paymentController');

router.post('/links', requireAuth, validate(createLinkSchema), createLink);
router.post('/orders', requireAuth, validate(createOrderSchema), newOrder);

module.exports = router;
