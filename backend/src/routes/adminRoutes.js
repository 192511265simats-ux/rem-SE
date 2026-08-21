const express = require('express');
const router = express.Router();
const {
    getAdminDashboard,
    getProducers,
    verifyProducer,
    getUsers,
    updateUserStatus,
    getAdminProducts,
    getAdminOrders,
    getCommissionConfig,
    updateCommissionConfig,
    getDisputes,
    resolveDispute
} = require('../controllers/adminController');
const { authenticate } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

// All routes here require Admin role
router.use(authenticate, requireRole('admin'));

router.get('/dashboard', getAdminDashboard);
router.get('/producers', getProducers);
router.put('/producers/:id/verify', verifyProducer);
router.get('/users', getUsers);
router.put('/users/:id/status', updateUserStatus);
router.get('/products', getAdminProducts);
router.get('/orders', getAdminOrders);
router.get('/commission', getCommissionConfig);
router.post('/commission', updateCommissionConfig);
router.get('/disputes', getDisputes);
router.put('/disputes/:id/resolve', resolveDispute);

module.exports = router;
