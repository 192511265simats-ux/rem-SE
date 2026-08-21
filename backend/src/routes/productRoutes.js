const express = require('express');
const router = express.Router();
const {
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
    toggleAvailability,
    deleteProduct
} = require('../controllers/productController');
const { authenticate } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

router.get('/', getProducts);
router.get('/:id', getProductById);

// Producer protected routes
router.post('/', authenticate, requireRole(['producer', 'admin']), createProduct);
router.put('/:id', authenticate, requireRole(['producer', 'admin']), updateProduct);
router.patch('/:id/availability', authenticate, requireRole(['producer', 'admin']), toggleAvailability);
router.delete('/:id', authenticate, requireRole(['producer', 'admin']), deleteProduct);

module.exports = router;
