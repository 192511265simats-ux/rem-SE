const express = require('express');
const router = express.Router();
const { raiseDispute, getMyDisputes } = require('../controllers/disputeController');
const { authenticate } = require('../middleware/authMiddleware');

router.use(authenticate);

router.post('/', raiseDispute);
router.get('/my-disputes', getMyDisputes);

module.exports = router;
