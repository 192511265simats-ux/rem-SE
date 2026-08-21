const express = require('express');
const router = express.Router();
const {
    createOrder,
    getBuyerOrders,
    getOrderTracking,
    updateOrderStatus,
    cancelOrder
} = require('../controllers/orderController');
const { authenticate } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

router.post('/', authenticate, requireRole('buyer'), createOrder);
router.get('/my-orders', authenticate, requireRole('buyer'), getBuyerOrders);
router.get('/track/:id', authenticate, getOrderTracking);
router.put('/:id/status', authenticate, requireRole(['producer', 'admin']), updateOrderStatus);
router.put('/:id/cancel', authenticate, requireRole(['buyer', 'admin']), cancelOrder);

module.exports = router;
