const router = require('express').Router();
const { requireAdmin } = require('../middlewares/auth');
const ctrl = require('../controllers/adminController');

router.use(requireAdmin);
router.get('/users', ctrl.listUsers);
router.patch('/users/:userId/suspend', ctrl.suspendUser);
router.patch('/users/:userId/freeze-withdrawals', ctrl.freezeWithdrawals);
router.put('/settings', ctrl.updateSetting);
router.get('/transactions/search', ctrl.searchTransactions);
router.post('/refunds/force', ctrl.forceRefund);
router.get('/risk-flags', ctrl.riskDashboard);
router.get('/analytics', ctrl.analytics);

module.exports = router;
