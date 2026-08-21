const express = require('express');
const router = express.Router();
const { registerBuyer, registerProducer, login, getMe } = require('../controllers/authController');
const { authenticate } = require('../middleware/authMiddleware');

router.post('/register/buyer', registerBuyer);
router.post('/register/producer', registerProducer);
router.post('/login', login);
router.get('/me', authenticate, getMe);

module.exports = router;
