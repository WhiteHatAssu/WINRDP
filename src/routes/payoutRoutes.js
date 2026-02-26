const router = require('express').Router();
const { requireAuth } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const { createPayoutSchema } = require('../validators/payoutValidator');
const { createPayout } = require('../controllers/payoutController');

router.post('/', requireAuth, validate(createPayoutSchema), createPayout);

module.exports = router;
