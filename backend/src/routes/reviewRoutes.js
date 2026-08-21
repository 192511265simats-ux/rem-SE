const express = require('express');
const router = express.Router();
const { createReview, getProductReviews } = require('../controllers/reviewController');
const { authenticate } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

router.get('/product/:productId', getProductReviews);
router.post('/', authenticate, requireRole('buyer'), createReview);

module.exports = router;
