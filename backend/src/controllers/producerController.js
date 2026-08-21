const { all, get, run } = require('../config/db');

// 1. Get Producer Dashboard Overview
const getProducerDashboard = async (req, res) => {
    try {
        const producer = req.user.producer;
        if (!producer) {
            return res.status(403).json({ success: false, message: 'Producer profile not found.' });
        }

        // Total products
        const totalProductsRow = await get('SELECT COUNT(*) as count FROM products WHERE producer_id = ?', [producer.id]);
        const totalProducts = totalProductsRow ? totalProductsRow.count : 0;

        // Low stock count (< 5)
        const lowStockRow = await get('SELECT COUNT(*) as count FROM products WHERE producer_id = ? AND stock_quantity <= 5 AND is_available = 1', [producer.id]);
        const lowStockCount = lowStockRow ? lowStockRow.count : 0;

        // Total orders containing this producer's items
        const totalOrdersRow = await get(
            `SELECT COUNT(DISTINCT order_id) as count 
             FROM order_items 
             WHERE producer_id = ?`,
            [producer.id]
        );
        const totalOrders = totalOrdersRow ? totalOrdersRow.count : 0;

        // Pending orders
        const pendingOrdersRow = await get(
            `SELECT COUNT(DISTINCT o.id) as count 
             FROM orders o
             JOIN order_items oi ON o.id = oi.order_id
             WHERE oi.producer_id = ? AND o.status IN ('order_placed', 'payment_confirmed', 'producer_notified', 'product_packed')`,
            [producer.id]
        );
        const pendingOrders = pendingOrdersRow ? pendingOrdersRow.count : 0;

        // Total gross sales & net settlements
        const salesRow = await get(
            `SELECT 
                SUM(gross_amount) as total_gross,
                SUM(commission_deducted) as total_commission,
                SUM(net_settlement_amount) as total_net
             FROM settlements 
             WHERE producer_id = ?`,
            [producer.id]
        );
        const totalGrossSales = salesRow && salesRow.total_gross ? salesRow.total_gross : 0;
        const totalCommissionPaid = salesRow && salesRow.total_commission ? salesRow.total_commission : 0;
        const totalNetEarnings = salesRow && salesRow.total_net ? salesRow.total_net : 0;

        // Pending settlement balance
        const pendingSettlementRow = await get(
            `SELECT SUM(net_settlement_amount) as pending_net 
             FROM settlements 
             WHERE producer_id = ? AND status = 'pending'`,
            [producer.id]
        );
        const pendingSettlement = pendingSettlementRow && pendingSettlementRow.pending_net ? pendingSettlementRow.pending_net : 0;

        // Recent incoming orders
        const recentOrders = await all(
            `SELECT DISTINCT
                o.id,
                o.order_number,
                o.status,
                o.total_amount,
                o.recipient_name,
                o.city,
                o.created_at,
                (SELECT COUNT(*) FROM order_items WHERE order_id = o.id AND producer_id = ?) as my_item_count
             FROM orders o
             JOIN order_items oi ON o.id = oi.order_id
             WHERE oi.producer_id = ?
             ORDER BY o.created_at DESC
             LIMIT 5`,
            [producer.id, producer.id]
        );

        // Low stock products list
        const lowStockProducts = await all(
            `SELECT id, name, price, stock_quantity, unit, image_url
             FROM products 
             WHERE producer_id = ? AND stock_quantity <= 5
             ORDER BY stock_quantity ASC
             LIMIT 5`,
            [producer.id]
        );

        return res.status(200).json({
            success: true,
            dashboard: {
                producer,
                totalProducts,
                lowStockCount,
                totalOrders,
                pendingOrders,
                totalGrossSales,
                totalCommissionPaid,
                totalNetEarnings,
                pendingSettlement,
                recentOrders,
                lowStockProducts
            }
        });
    } catch (error) {
        console.error('getProducerDashboard error:', error);
        return res.status(500).json({ success: false, message: 'Failed to load producer dashboard.' });
    }
};

// 2. Get All Products for Producer
const getMyProducts = async (req, res) => {
    try {
        const producer = req.user.producer;
        const { search, category, stockStatus } = req.query;

        let query = `
            SELECT p.*, c.name as category_name 
            FROM products p
            JOIN categories c ON p.category_id = c.id
            WHERE p.producer_id = ?
        `;
        const params = [producer.id];

        if (search) {
            query += ` AND p.name LIKE ?`;
            params.push(`%${search.trim()}%`);
        }

        if (category && category !== 'all') {
            query += ` AND c.slug = ?`;
            params.push(category);
        }

        if (stockStatus === 'low') {
            query += ` AND p.stock_quantity <= 5`;
        } else if (stockStatus === 'out') {
            query += ` AND p.stock_quantity = 0`;
        }

        query += ` ORDER BY p.created_at DESC`;

        const products = await all(query, params);
        return res.status(200).json({ success: true, products });
    } catch (error) {
        console.error('getMyProducts error:', error);
        return res.status(500).json({ success: false, message: 'Failed to fetch producer products.' });
    }
};

// 3. Get Producer Orders (Orders with items from this producer)
const getProducerOrders = async (req, res) => {
    try {
        const producer = req.user.producer;

        const orders = await all(
            `SELECT DISTINCT
                o.id,
                o.order_number,
                o.created_at,
                o.status as order_status,
                o.payment_status,
                o.recipient_name,
                o.recipient_phone,
                o.delivery_address,
                o.city,
                o.state,
                o.pincode,
                d.tracking_number,
                d.current_status as logistics_status
             FROM orders o
             JOIN order_items oi ON o.id = oi.order_id
             LEFT JOIN deliveries d ON o.id = d.order_id
             WHERE oi.producer_id = ?
             ORDER BY o.created_at DESC`,
            [producer.id]
        );

        for (const order of orders) {
            const items = await all(
                `SELECT 
                    oi.*,
                    p.name as product_name,
                    p.image_url as product_image,
                    p.unit as product_unit
                 FROM order_items oi
                 JOIN products p ON oi.product_id = p.id
                 WHERE oi.order_id = ? AND oi.producer_id = ?`,
                [order.id, producer.id]
            );
            order.items = items;
            order.my_subtotal = items.reduce((acc, it) => acc + it.subtotal, 0);
        }

        return res.status(200).json({ success: true, orders });
    } catch (error) {
        console.error('getProducerOrders error:', error);
        return res.status(500).json({ success: false, message: 'Failed to fetch producer orders.' });
    }
};

// 4. Update Inventory Stock Quantity
const updateStock = async (req, res) => {
    try {
        const producer = req.user.producer;
        const { productId, stockQuantity, price, isAvailable } = req.body;

        if (!productId) {
            return res.status(400).json({ success: false, message: 'Product ID is required.' });
        }

        const product = await get('SELECT * FROM products WHERE id = ? AND producer_id = ?', [productId, producer.id]);
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found or unauthorized.' });
        }

        await run(
            `UPDATE products SET 
                stock_quantity = COALESCE(?, stock_quantity),
                price = COALESCE(?, price),
                is_available = COALESCE(?, is_available),
                updated_at = CURRENT_TIMESTAMP
             WHERE id = ?`,
            [
                stockQuantity !== undefined ? Number(stockQuantity) : null,
                price !== undefined ? Number(price) : null,
                isAvailable !== undefined ? (isAvailable ? 1 : 0) : null,
                productId
            ]
        );

        return res.status(200).json({ success: true, message: 'Inventory updated successfully.' });
    } catch (error) {
        console.error('updateStock error:', error);
        return res.status(500).json({ success: false, message: 'Failed to update stock.' });
    }
};

// 5. Request Logistics Pickup (Producer marks order packed & ready)
const requestLogisticsPickup = async (req, res) => {
    try {
        const producer = req.user.producer;
        const { orderId } = req.body;

        const order = await get('SELECT * FROM orders WHERE id = ?', [orderId]);
        if (!order) {
            return res.status(404).json({ success: false, message: 'Order not found.' });
        }

        // Advance status to 'product_packed'
        await run(
            `UPDATE orders SET status = "product_packed", updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
            [orderId]
        );

        await run(
            `UPDATE deliveries SET 
                current_status = "Product Packed & Pickup Requested", 
                notes = "Artisan has packed items in eco-friendly packaging. Cooperative courier dispatch alerted.",
                updated_at = CURRENT_TIMESTAMP
             WHERE order_id = ?`,
            [orderId]
        );

        // Notify Buyer
        const buyer = await get('SELECT user_id FROM buyers WHERE id = ?', [order.buyer_id]);
        if (buyer) {
            await run(
                'INSERT INTO notifications (user_id, title, message, type, link) VALUES (?, ?, ?, ?, ?)',
                [
                    buyer.user_id,
                    'Product Packed by Rural Artisan! 📦',
                    `Your items for order ${order.order_number} have been carefully packed and scheduled for courier pickup.`,
                    'order',
                    `/orders/track/${order.id}`
                ]
            );
        }

        return res.status(200).json({
            success: true,
            message: 'Logistics pickup requested. Courier notified.'
        });
    } catch (error) {
        console.error('requestLogisticsPickup error:', error);
        return res.status(500).json({ success: false, message: 'Failed to request logistics pickup.' });
    }
};

// 6. Get Settlements Report
const getSettlementsReport = async (req, res) => {
    try {
        const producer = req.user.producer;

        const settlements = await all(
            `SELECT 
                s.*,
                o.order_number,
                o.created_at as order_date,
                o.status as order_status
             FROM settlements s
             JOIN orders o ON s.order_id = o.id
             WHERE s.producer_id = ?
             ORDER BY s.created_at DESC`,
            [producer.id]
        );

        const summary = await get(
            `SELECT 
                COUNT(*) as total_settlements,
                SUM(gross_amount) as total_gross,
                SUM(commission_deducted) as total_commission,
                SUM(net_settlement_amount) as total_net,
                SUM(CASE WHEN status = 'paid' THEN net_settlement_amount ELSE 0 END) as paid_amount,
                SUM(CASE WHEN status = 'pending' THEN net_settlement_amount ELSE 0 END) as pending_amount
             FROM settlements 
             WHERE producer_id = ?`,
            [producer.id]
        );

        return res.status(200).json({
            success: true,
            settlements,
            summary: summary || {
                total_settlements: 0,
                total_gross: 0,
                total_commission: 0,
                total_net: 0,
                paid_amount: 0,
                pending_amount: 0
            }
        });
    } catch (error) {
        console.error('getSettlementsReport error:', error);
        return res.status(500).json({ success: false, message: 'Failed to load settlements report.' });
    }
};

// 7. Get Public Producer Profile with Story, Verification & Products
const getPublicProducerProfile = async (req, res) => {
    try {
        const { id } = req.params;

        const producer = await get(
            `SELECT 
                p.*,
                c.name as category_name,
                c.slug as category_slug
             FROM producers p
             LEFT JOIN categories c ON p.product_category_id = c.id
             WHERE p.id = ? OR p.user_id = ?`,
            [id, id]
        );

        if (!producer) {
            return res.status(404).json({ success: false, message: 'Producer not found.' });
        }

        // Fetch producer's products
        const products = await all(
            `SELECT p.*, c.name as category_name, c.slug as category_slug 
             FROM products p
             JOIN categories c ON p.category_id = c.id
             WHERE p.producer_id = ? AND p.is_available = 1 AND p.is_approved = 1
             ORDER BY p.rating DESC, p.created_at DESC`,
            [producer.id]
        );

        // Fetch reviews for this producer's products
        const reviews = await all(
            `SELECT 
                r.*,
                b.full_name as buyer_name,
                p.name as product_name
             FROM reviews r
             JOIN products p ON r.product_id = p.id
             JOIN buyers b ON r.buyer_id = b.id
             WHERE p.producer_id = ?
             ORDER BY r.created_at DESC
             LIMIT 15`,
            [producer.id]
        );

        return res.status(200).json({
            success: true,
            producer,
            products,
            reviews
        });
    } catch (error) {
        console.error('getPublicProducerProfile error:', error);
        return res.status(500).json({ success: false, message: 'Failed to load producer profile.' });
    }
};

// 8. Update Producer Profile (Bio, Story, Image)
const updateProducerProfile = async (req, res) => {
    try {
        const producer = req.user.producer;
        const { business_name, description, village, district, state, profile_image, bank_account_details } = req.body;

        await run(
            `UPDATE producers SET 
                business_name = COALESCE(?, business_name),
                description = COALESCE(?, description),
                village = COALESCE(?, village),
                district = COALESCE(?, district),
                state = COALESCE(?, state),
                profile_image = COALESCE(?, profile_image),
                bank_account_details = COALESCE(?, bank_account_details),
                updated_at = CURRENT_TIMESTAMP
             WHERE id = ?`,
            [
                business_name || null,
                description || null,
                village || null,
                district || null,
                state || null,
                profile_image || null,
                bank_account_details || null,
                producer.id
            ]
        );

        return res.status(200).json({ success: true, message: 'Producer profile updated successfully.' });
    } catch (error) {
        console.error('updateProducerProfile error:', error);
        return res.status(500).json({ success: false, message: 'Failed to update producer profile.' });
    }
};

module.exports = {
    getProducerDashboard,
    getMyProducts,
    getProducerOrders,
    updateStock,
    requestLogisticsPickup,
    getSettlementsReport,
    getPublicProducerProfile,
    updateProducerProfile
};
