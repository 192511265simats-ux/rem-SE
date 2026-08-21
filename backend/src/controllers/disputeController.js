const { all, get, run } = require('../config/db');

// 1. Raise Dispute
const raiseDispute = async (req, res) => {
    try {
        const userId = req.user.id;
        const { order_id, reason, description } = req.body;

        if (!order_id || !reason || !description) {
            return res.status(400).json({ success: false, message: 'Order ID, reason, and detailed description are required.' });
        }

        const order = await get('SELECT * FROM orders WHERE id = ?', [order_id]);
        if (!order) {
            return res.status(404).json({ success: false, message: 'Order not found.' });
        }

        const result = await run(
            `INSERT INTO disputes (order_id, raised_by_user_id, reason, description, status)
             VALUES (?, ?, ?, ?, 'open')`,
            [order_id, userId, reason, description]
        );

        // Notify Admins
        const admins = await all('SELECT id FROM users WHERE role = "admin"');
        for (const admin of admins) {
            await run(
                'INSERT INTO notifications (user_id, title, message, type, link) VALUES (?, ?, ?, ?, ?)',
                [
                    admin.id,
                    'New Dispute Raised',
                    `A dispute was raised for order ${order.order_number} regarding "${reason}".`,
                    'dispute',
                    '/admin/disputes'
                ]
            );
        }

        return res.status(201).json({
            success: true,
            message: 'Dispute submitted. A cooperative representative will investigate and resolve.',
            disputeId: result.lastID
        });
    } catch (error) {
        console.error('raiseDispute error:', error);
        return res.status(500).json({ success: false, message: 'Failed to raise dispute.' });
    }
};

// 2. Get User's Disputes
const getMyDisputes = async (req, res) => {
    try {
        const userId = req.user.id;

        const disputes = await all(
            `SELECT 
                d.*,
                o.order_number,
                o.total_amount,
                o.status as order_status
             FROM disputes d
             JOIN orders o ON d.order_id = o.id
             WHERE d.raised_by_user_id = ?
             ORDER BY d.created_at DESC`,
            [userId]
        );

        return res.status(200).json({ success: true, disputes });
    } catch (error) {
        console.error('getMyDisputes error:', error);
        return res.status(500).json({ success: false, message: 'Failed to fetch disputes.' });
    }
};

module.exports = {
    raiseDispute,
    getMyDisputes
};
