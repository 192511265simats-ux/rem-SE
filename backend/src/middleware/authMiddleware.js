const jwt = require('jsonwebtoken');
const { get } = require('../config/db');

const authenticate = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ success: false, message: 'Authentication required. No token provided.' });
        }

        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'rural_secret');

        // Fetch user from database
        const user = await get('SELECT id, email, phone, role, status FROM users WHERE id = ?', [decoded.id]);
        if (!user) {
            return res.status(401).json({ success: false, message: 'Invalid token. User no longer exists.' });
        }

        if (user.status === 'suspended') {
            return res.status(403).json({ success: false, message: 'Account is suspended. Please contact the cooperative admin.' });
        }

        // Attach profile details if buyer or producer
        if (user.role === 'buyer') {
            const buyer = await get('SELECT id, full_name, address, city, state, pincode FROM buyers WHERE user_id = ?', [user.id]);
            user.buyer = buyer;
        } else if (user.role === 'producer') {
            const producer = await get(
                'SELECT id, full_name, business_name, product_category_id, village, district, state, pincode, coop_member_id, verification_status, rating, total_reviews FROM producers WHERE user_id = ?',
                [user.id]
            );
            user.producer = producer;
        }

        req.user = user;
        next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ success: false, message: 'Session expired. Please log in again.' });
        }
        return res.status(401).json({ success: false, message: 'Invalid authentication token.' });
    }
};

module.exports = { authenticate };
