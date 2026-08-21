const express = require('express');
const router = express.Router();
const { getReports } = require('../controllers/reportController');
const { authenticate } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

router.get('/', authenticate, requireRole('admin'), getReports);

module.exports = router;
