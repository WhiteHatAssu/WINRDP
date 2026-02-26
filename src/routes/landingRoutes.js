const router = require('express').Router();
const { requireAuth } = require('../middlewares/auth');
const { createLanding, renderLanding } = require('../controllers/landingController');

router.post('/landing-pages', requireAuth, createLanding);
router.get('/:username/:slug', renderLanding);

module.exports = router;
