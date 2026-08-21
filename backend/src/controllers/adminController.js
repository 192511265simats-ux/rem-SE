const { all, get, run } = require('../config/db');

// 1. Executive Admin Dashboard Analytics
const getAdminDashboard = async (req, res) => {
    try {
        // Producer stats
        const producerStats = await get(`
            SELECT 
                COUNT(*) as total,
                SUM(CASE WHEN verification_status = 'approved' THEN 1 ELSE 0 END) as approved,
                SUM(CASE WHEN verification_status = 'pending' THEN 1 ELSE 0 END) as pending,
                SUM(CASE WHEN verification_status = 'rejected' THEN 1 ELSE 0 END) as rejected,
                SUM(CASE WHEN verification_status = 'suspended' THEN 1 ELSE 0 END) as suspended
            FROM producers
        `);

        // Buyer stats
        const buyerStats = await get('SELECT COUNT(*) as total FROM buyers');

        // Product stats
        const productStats = await get(`
            SELECT 
                COUNT(*) as total,
                SUM(CASE WHEN is_available = 1 THEN 1 ELSE 0 END) as active,
                SUM(CASE WHEN stock_quantity <= 5 THEN 1 ELSE 0 END) as low_stock
            FROM products
        `);

        // Order & Financial stats
        const orderStats = await get(`
            SELECT 
                COUNT(*) as total_orders,
                SUM(CASE WHEN status != 'cancelled' THEN total_amount ELSE 0 END) as gross_sales,
                SUM(CASE WHEN status != 'cancelled' THEN commission_amount ELSE 0 END) as commission_collected,
                SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END) as delivered_orders,
                SUM(CASE WHEN status = 'payment_confirmed' OR status = 'producer_notified' OR status = 'product_packed' THEN 1 ELSE 0 END) as processing_orders
            FROM orders
        `);

        // Dispute stats
        const disputeStats = await get(`
            SELECT 
                COUNT(*) as total,
                SUM(CASE WHEN status = 'open' THEN 1 ELSE 0 END) as open_disputes
            FROM disputes
        `);

        // Chart Data: Category Distribution
        const categoryDistribution = await all(`
            SELECT 
                c.name as category,
                COUNT(p.id) as product_count,
                COALESCE(SUM(oi.quantity), 0) as total_sold
            FROM categories c
            LEFT JOIN products p ON c.id = p.category_id
            LEFT JOIN order_items oi ON p.id = oi.product_id
            GROUP BY c.id
        `);

        // Chart Data: Recent Sales / Orders overview
        const recentOrders = await all(`
            SELECT 
                o.id,
                o.order_number,
                o.total_amount,
                o.commission_amount,
                o.status,
                o.created_at,
                b.full_name as buyer_name,
                (SELECT COUNT(*) FROM order_items WHERE order_id = o.id) as item_count
            FROM orders o
            JOIN buyers b ON o.buyer_id = b.id
            ORDER BY o.created_at DESC
            LIMIT 6
        `);

        // Pending Producer Verifications
        const pendingProducers = await all(`
            SELECT 
                p.id,
                p.full_name,
                p.business_name,
                p.village,
                p.district,
                p.state,
                p.coop_member_id,
                p.created_at,
                c.name as category_name
            FROM producers p
            LEFT JOIN categories c ON p.product_category_id = c.id
            WHERE p.verification_status = 'pending'
            ORDER BY p.created_at DESC
            LIMIT 5
        `);

        // Current commission rate
        const commission = await get('SELECT rate_percentage FROM commissions ORDER BY id DESC LIMIT 1');

        return res.status(200).json({
            success: true,
            dashboard: {
                producers: producerStats,
                buyers: buyerStats ? buyerStats.total : 0,
                products: productStats,
                orders: orderStats,
                disputes: disputeStats,
                currentCommissionRate: commission ? commission.rate_percentage : 5.0,
                categoryDistribution,
                recentOrders,
                pendingProducers
            }
        });
    } catch (error) {
        console.error('getAdminDashboard error:', error);
        return res.status(500).json({ success: false, message: 'Failed to load admin dashboard analytics.' });
    }
};

// 2. Get All Producers with Filters
const getProducers = async (req, res) => {
    try {
        const { status, search } = req.query;

        let query = `
            SELECT 
                p.*,
                u.email,
                u.phone,
                u.status as user_status,
                c.name as category_name,
                (SELECT COUNT(*) FROM products WHERE producer_id = p.id) as product_count,
                (SELECT COUNT(DISTINCT order_id) FROM order_items WHERE producer_id = p.id) as order_count,
                (SELECT COALESCE(SUM(gross_amount), 0) FROM settlements WHERE producer_id = p.id) as total_gross
            FROM producers p
            JOIN users u ON p.user_id = u.id
            LEFT JOIN categories c ON p.product_category_id = c.id
            WHERE 1=1
        `;
        const params = [];

        if (status && status !== 'all') {
            query += ` AND p.verification_status = ?`;
            params.push(status);
        }

        if (search) {
            query += ` AND (p.full_name LIKE ? OR p.business_name LIKE ? OR p.coop_member_id LIKE ? OR p.village LIKE ? OR p.district LIKE ? OR u.email LIKE ?)`;
            const s = `%${search.trim()}%`;
            params.push(s, s, s, s, s, s);
        }

        query += ` ORDER BY CASE WHEN p.verification_status = 'pending' THEN 0 ELSE 1 END, p.created_at DESC`;

        const producers = await all(query, params);
        return res.status(200).json({ success: true, producers });
    } catch (error) {
        console.error('getProducers error:', error);
        return res.status(500).json({ success: false, message: 'Failed to fetch producers list.' });
    }
};

// 3. Verify Producer (Approve / Reject / Suspend / Activate)
const verifyProducer = async (req, res) => {
    try {
        const { id } = req.params;
        const { action, reason } = req.body; // action: 'approve' | 'reject' | 'suspend' | 'activate'

        const producer = await get('SELECT * FROM producers WHERE id = ?', [id]);
        if (!producer) {
            return res.status(404).json({ success: false, message: 'Producer not found.' });
        }

        let newStatus = 'approved';
        let userStatus = 'active';
        let notifTitle = 'Cooperative Producer Account Approved! 🎉';
        let notifMsg = 'Congratulations! Your rural producer account has been verified by the Cooperative Administrator. You can now list products and receive direct orders.';

        if (action === 'reject') {
            newStatus = 'rejected';
            userStatus = 'pending';
            notifTitle = 'Producer Verification Update';
            notifMsg = `Your registration could not be verified at this time. Reason: ${reason || 'Cooperative credentials requirement'}. Please contact cooperative office.`;
        } else if (action === 'suspend') {
            newStatus = 'suspended';
            userStatus = 'suspended';
            notifTitle = 'Producer Account Suspended';
            notifMsg = `Your producer account has been suspended. Reason: ${reason || 'Cooperative compliance review'}.`;
        } else if (action === 'activate') {
            newStatus = 'approved';
            userStatus = 'active';
            notifTitle = 'Producer Account Re-activated';
            notifMsg = 'Your producer account has been re-activated by the cooperative administrator.';
        }

        await run('UPDATE producers SET verification_status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [newStatus, id]);
        await run('UPDATE users SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [userStatus, producer.user_id]);

        // Send notification to producer
        await run(
            'INSERT INTO notifications (user_id, title, message, type, link) VALUES (?, ?, ?, ?, ?)',
            [producer.user_id, notifTitle, notifMsg, 'verification', '/producer/dashboard']
        );

        return res.status(200).json({
            success: true,
            message: `Producer ${producer.business_name} status updated to ${newStatus}.`,
            verification_status: newStatus
        });
    } catch (error) {
        console.error('verifyProducer error:', error);
        return res.status(500).json({ success: false, message: 'Failed to update producer verification.' });
    }
};

// 4. Get User Directory (Buyers, Producers, Admins)
const getUsers = async (req, res) => {
    try {
        const { role, status, search } = req.query;

        let query = `
            SELECT 
                u.id,
                u.email,
                u.phone,
                u.role,
                u.status,
                u.created_at,
                COALESCE(b.full_name, pr.full_name, 'Admin') as display_name,
                COALESCE(b.city, pr.district, 'Headquarters') as location,
                pr.business_name,
                pr.coop_member_id
            FROM users u
            LEFT JOIN buyers b ON u.id = b.user_id
            LEFT JOIN producers pr ON u.id = pr.user_id
            WHERE 1=1
        `;
        const params = [];

        if (role && role !== 'all') {
            query += ` AND u.role = ?`;
            params.push(role);
        }

        if (status && status !== 'all') {
            query += ` AND u.status = ?`;
            params.push(status);
        }

        if (search) {
            query += ` AND (u.email LIKE ? OR u.phone LIKE ? OR b.full_name LIKE ? OR pr.full_name LIKE ? OR pr.business_name LIKE ?)`;
            const s = `%${search.trim()}%`;
            params.push(s, s, s, s, s);
        }

        query += ` ORDER BY u.created_at DESC`;

        const users = await all(query, params);
        return res.status(200).json({ success: true, users });
    } catch (error) {
        console.error('getUsers error:', error);
        return res.status(500).json({ success: false, message: 'Failed to fetch users directory.' });
    }
};

// 5. Update User Status (Suspend / Activate)
const updateUserStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!['active', 'suspended', 'pending'].includes(status)) {
            return res.status(400).json({ success: false, message: 'Invalid status specified.' });
        }

        // Prevent suspending self
        if (Number(id) === req.user.id) {
            return res.status(400).json({ success: false, message: 'You cannot suspend your own admin account.' });
        }

        await run('UPDATE users SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [status, id]);

        return res.status(200).json({ success: true, message: `User status changed to ${status}.` });
    } catch (error) {
        console.error('updateUserStatus error:', error);
        return res.status(500).json({ success: false, message: 'Failed to update user status.' });
    }
};

// 6. Admin Product Management (List, Moderate, Approve, Delete)
const getAdminProducts = async (req, res) => {
    try {
        const { search, category, status } = req.query;

        let query = `
            SELECT 
                p.*,
                c.name as category_name,
                pr.business_name as producer_business_name,
                pr.full_name as producer_name,
                pr.village,
                pr.district
            FROM products p
            JOIN producers pr ON p.producer_id = pr.id
            JOIN categories c ON p.category_id = c.id
            WHERE 1=1
        `;
        const params = [];

        if (search) {
            query += ` AND (p.name LIKE ? OR pr.business_name LIKE ? OR pr.village LIKE ?)`;
            const s = `%${search.trim()}%`;
            params.push(s, s, s);
        }

        if (category && category !== 'all') {
            query += ` AND c.slug = ?`;
            params.push(category);
        }

        if (status === 'available') {
            query += ` AND p.is_available = 1`;
        } else if (status === 'unavailable') {
            query += ` AND p.is_available = 0`;
        }

        query += ` ORDER BY p.created_at DESC`;

        const products = await all(query, params);
        return res.status(200).json({ success: true, products });
    } catch (error) {
        console.error('getAdminProducts error:', error);
        return res.status(500).json({ success: false, message: 'Failed to fetch admin products.' });
    }
};

// 7. Admin Orders List
const getAdminOrders = async (req, res) => {
    try {
        const { status, search } = req.query;

        let query = `
            SELECT 
                o.*,
                b.full_name as buyer_name,
                b.city as buyer_city,
                d.tracking_number,
                d.current_status as delivery_status,
                (SELECT COUNT(*) FROM order_items WHERE order_id = o.id) as item_count
            FROM orders o
            JOIN buyers b ON o.buyer_id = b.id
            LEFT JOIN deliveries d ON o.id = d.order_id
            WHERE 1=1
        `;
        const params = [];

        if (status && status !== 'all') {
            query += ` AND o.status = ?`;
            params.push(status);
        }

        if (search) {
            query += ` AND (o.order_number LIKE ? OR b.full_name LIKE ? OR d.tracking_number LIKE ?)`;
            const s = `%${search.trim()}%`;
            params.push(s, s, s);
        }

        query += ` ORDER BY o.created_at DESC`;

        const orders = await all(query, params);

        for (const order of orders) {
            const items = await all(
                `SELECT 
                    oi.*,
                    p.name as product_name,
                    pr.business_name as producer_business_name
                 FROM order_items oi
                 JOIN products p ON oi.product_id = p.id
                 JOIN producers pr ON oi.producer_id = pr.id
                 WHERE oi.order_id = ?`,
                [order.id]
            );
            order.items = items;
        }

        return res.status(200).json({ success: true, orders });
    } catch (error) {
        console.error('getAdminOrders error:', error);
        return res.status(500).json({ success: false, message: 'Failed to fetch admin orders.' });
    }
};

// 8. Commission Configuration
const getCommissionConfig = async (req, res) => {
    try {
        const history = await all(`
            SELECT c.*, u.email as created_by_email
            FROM commissions c
            LEFT JOIN users u ON c.created_by = u.id
            ORDER BY c.created_at DESC
        `);

        const current = history.length > 0 ? history[0] : { rate_percentage: 5.0 };

        return res.status(200).json({
            success: true,
            currentRate: current.rate_percentage,
            history
        });
    } catch (error) {
        console.error('getCommissionConfig error:', error);
        return res.status(500).json({ success: false, message: 'Failed to get commission config.' });
    }
};

const updateCommissionConfig = async (req, res) => {
    try {
        const { rate_percentage, description, category_id } = req.body;

        if (rate_percentage === undefined || Number(rate_percentage) < 0 || Number(rate_percentage) > 30) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a valid transparent commission rate between 0% and 30%.'
            });
        }

        await run(
            `INSERT INTO commissions (rate_percentage, category_id, effective_date, description, created_by)
             VALUES (?, ?, DATE('now'), ?, ?)`,
            [
                Number(rate_percentage),
                category_id || null,
                description || `Updated cooperative platform fee to ${rate_percentage}%`,
                req.user.id
            ]
        );

        return res.status(201).json({
            success: true,
            message: `Platform commission rate updated to ${rate_percentage}%.`,
            rate_percentage: Number(rate_percentage)
        });
    } catch (error) {
        console.error('updateCommissionConfig error:', error);
        return res.status(500).json({ success: false, message: 'Failed to update commission rate.' });
    }
};

// 9. Dispute Management
const getDisputes = async (req, res) => {
    try {
        const disputes = await all(`
            SELECT 
                d.*,
                o.order_number,
                o.total_amount,
                o.status as order_status,
                u.email as raised_by_email,
                u.role as raised_by_role,
                COALESCE(b.full_name, pr.full_name) as raised_by_name
            FROM disputes d
            JOIN orders o ON d.order_id = o.id
            JOIN users u ON d.raised_by_user_id = u.id
            LEFT JOIN buyers b ON u.id = b.user_id
            LEFT JOIN producers pr ON u.id = pr.user_id
            ORDER BY CASE WHEN d.status = 'open' THEN 0 ELSE 1 END, d.created_at DESC
        `);

        return res.status(200).json({ success: true, disputes });
    } catch (error) {
        console.error('getDisputes error:', error);
        return res.status(500).json({ success: false, message: 'Failed to fetch disputes.' });
    }
};

const resolveDispute = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, admin_resolution } = req.body;

        if (!['under_review', 'resolved', 'rejected'].includes(status)) {
            return res.status(400).json({ success: false, message: 'Invalid dispute resolution status.' });
        }

        const dispute = await get('SELECT * FROM disputes WHERE id = ?', [id]);
        if (!dispute) {
            return res.status(404).json({ success: false, message: 'Dispute not found.' });
        }

        await run(
            `UPDATE disputes SET 
                status = ?, 
                admin_resolution = ?, 
                resolved_by = ?, 
                updated_at = CURRENT_TIMESTAMP 
             WHERE id = ?`,
            [status, admin_resolution || 'Resolution finalized by Cooperative Administration.', req.user.id, id]
        );

        // Notify user who raised dispute
        await run(
            'INSERT INTO notifications (user_id, title, message, type, link) VALUES (?, ?, ?, ?, ?)',
            [
                dispute.raised_by_user_id,
                `Dispute Status Updated: ${status.toUpperCase()}`,
                `Resolution on Order: ${admin_resolution || 'Please review resolution details.'}`,
                'dispute',
                '/buyer/orders'
            ]
        );

        return res.status(200).json({
            success: true,
            message: `Dispute marked as ${status}.`
        });
    } catch (error) {
        console.error('resolveDispute error:', error);
        return res.status(500).json({ success: false, message: 'Failed to resolve dispute.' });
    }
};

module.exports = {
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
};
