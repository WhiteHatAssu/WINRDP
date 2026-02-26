const router = require('express').Router();
const { razorpayWebhook } = require('../controllers/webhookController');

router.post('/razorpay', razorpayWebhook);

module.exports = router;
