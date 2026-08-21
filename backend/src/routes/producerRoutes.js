const express = require('express');
const router = express.Router();
const {
    getProducerDashboard,
    getMyProducts,
    getProducerOrders,
    updateStock,
    requestLogisticsPickup,
    getSettlementsReport,
    getPublicProducerProfile,
    updateProducerProfile
} = require('../controllers/producerController');
const { authenticate } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

// Public route to view producer profile
router.get('/public/:id', getPublicProducerProfile);

// Producer protected routes
router.get('/dashboard', authenticate, requireRole('producer'), getProducerDashboard);
router.get('/products', authenticate, requireRole('producer'), getMyProducts);
router.get('/orders', authenticate, requireRole('producer'), getProducerOrders);
router.patch('/inventory/stock', authenticate, requireRole('producer'), updateStock);
router.post('/orders/request-pickup', authenticate, requireRole('producer'), requestLogisticsPickup);
router.get('/settlements', authenticate, requireRole('producer'), getSettlementsReport);
router.put('/profile', authenticate, requireRole('producer'), updateProducerProfile);

module.exports = router;
