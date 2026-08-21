const { all, get, run } = require('../config/db');

// Helper to generate readable Order Number
const generateOrderNumber = () => {
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const rand = Math.floor(1000 + Math.random() * 9000);
    return `ORD-${dateStr}-${rand}`;
};

// Helper to generate Tracking Number
const generateTrackingNumber = () => {
    const rand = Math.floor(100000 + Math.random() * 900000);
    return `TRK-RURAL-${rand}`;
};

// 1. Create Order (Checkout with Payment Simulation)
const createOrder = async (req, res) => {
    try {
        const buyer = req.user.buyer;
        if (!buyer) {
            return res.status(403).json({ success: false, message: 'Only registered buyers can place orders.' });
        }

        const {
            items, // Array of { productId, quantity }
            delivery_address,
            city,
            state,
            pincode,
            recipient_name,
            recipient_phone,
            payment_method = 'demo',
            payment_details
        } = req.body;

        if (!items || !items.length) {
            return res.status(400).json({ success: false, message: 'Order must contain at least one item.' });
        }

        if (!delivery_address || !city || !state || !pincode || !recipient_name || !recipient_phone) {
            return res.status(400).json({ success: false, message: 'All delivery address fields are required.' });
        }

        // Fetch active commission rate
        const commRow = await get('SELECT rate_percentage FROM commissions ORDER BY id DESC LIMIT 1');
        const commissionRate = commRow ? commRow.rate_percentage : 5.0;

        let subtotal = 0;
        const verifiedItems = [];
        const producerItemsMap = {}; // Group items by producer for settlements

        // Verify products & stock
        for (const item of items) {
            const product = await get(
                `SELECT p.*, pr.id as producer_id, pr.business_name, pr.user_id as producer_user_id 
                 FROM products p 
                 JOIN producers pr ON p.producer_id = pr.id 
                 WHERE p.id = ?`,
                [item.productId]
            );

            if (!product) {
                return res.status(400).json({ success: false, message: `Product ID ${item.productId} was not found.` });
            }

            if (!product.is_available) {
                return res.status(400).json({ success: false, message: `"${product.name}" is currently marked unavailable.` });
            }

            if (product.stock_quantity < item.quantity) {
                return res.status(400).json({
                    success: false,
                    message: `Insufficient stock for "${product.name}". Available: ${product.stock_quantity}, requested: ${item.quantity}.`
                });
            }

            const itemSubtotal = product.price * item.quantity;
            subtotal += itemSubtotal;

            verifiedItems.push({
                productId: product.id,
                name: product.name,
                producerId: product.producer_id,
                producerUserId: product.producer_user_id,
                businessName: product.business_name,
                quantity: item.quantity,
                unitPrice: product.price,
                subtotal: itemSubtotal
            });

            if (!producerItemsMap[product.producer_id]) {
                producerItemsMap[product.producer_id] = {
                    producerUserId: product.producer_user_id,
                    businessName: product.business_name,
                    gross: 0,
                    products: []
                };
            }
            producerItemsMap[product.producer_id].gross += itemSubtotal;
            producerItemsMap[product.producer_id].products.push(product.name);
        }

        const deliveryCharge = 50.0;
        const commissionAmount = Number((subtotal * (commissionRate / 100)).toFixed(2));
        const totalAmount = Number((subtotal + deliveryCharge).toFixed(2));

        const orderNumber = generateOrderNumber();

        // 1. Insert Order
        const orderRes = await run(
            `INSERT INTO orders 
            (order_number, buyer_id, total_amount, subtotal, commission_amount, delivery_charge, delivery_address, city, state, pincode, recipient_name, recipient_phone, payment_method, payment_status, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'paid', 'payment_confirmed')`,
            [
                orderNumber,
                buyer.id,
                totalAmount,
                subtotal,
                commissionAmount,
                deliveryCharge,
                delivery_address,
                city,
                state,
                pincode,
                recipient_name,
                recipient_phone,
                payment_method
            ]
        );
        const orderId = orderRes.lastID;

        // 2. Insert Order Items & update stock
        for (const item of verifiedItems) {
            await run(
                `INSERT INTO order_items (order_id, product_id, producer_id, quantity, unit_price, subtotal, status)
                 VALUES (?, ?, ?, ?, ?, ?, 'confirmed')`,
                [orderId, item.productId, item.producerId, item.quantity, item.unitPrice, item.subtotal]
            );

            // Decrement stock & increment sold
            await run(
                `UPDATE products SET 
                    stock_quantity = stock_quantity - ?, 
                    sold_quantity = sold_quantity + ?, 
                    updated_at = CURRENT_TIMESTAMP 
                 WHERE id = ?`,
                [item.quantity, item.quantity, item.productId]
            );
        }

        // 3. Record Payment (Simulated)
        const txnId = `TXN-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
        await run(
            `INSERT INTO payments (order_id, payment_method, transaction_id, amount, status, payment_details)
             VALUES (?, ?, ?, ?, 'success', ?)`,
            [
                orderId,
                payment_method,
                txnId,
                totalAmount,
                JSON.stringify(payment_details || { method: payment_method, timestamp: new Date().toISOString() })
            ]
        );

        // 4. Create Logistics / Delivery record
        const trackingNumber = generateTrackingNumber();
        await run(
            `INSERT INTO deliveries (order_id, tracking_number, courier_name, current_status, pickup_date, estimated_delivery, notes)
             VALUES (?, ?, 'Rural Coop Express Logistics', 'Payment Confirmed', datetime('now', '+1 days'), datetime('now', '+3 days'), 'Order received and scheduled for rural producer pickup.')`,
            [orderId, trackingNumber]
        );

        // 5. Create Pending Settlements for each involved producer
        for (const [prodId, prodData] of Object.entries(producerItemsMap)) {
            const prodGross = prodData.gross;
            const prodCommission = Number((prodGross * (commissionRate / 100)).toFixed(2));
            const netSettlement = Number((prodGross - prodCommission).toFixed(2));

            await run(
                `INSERT INTO settlements (producer_id, order_id, gross_amount, commission_deducted, delivery_deducted, net_settlement_amount, status)
                 VALUES (?, ?, ?, ?, 0, ?, 'pending')`,
                [Number(prodId), orderId, prodGross, prodCommission, netSettlement]
            );

            // Notify Producer of new order
            await run(
                'INSERT INTO notifications (user_id, title, message, type, link) VALUES (?, ?, ?, ?, ?)',
                [
                    prodData.producerUserId,
                    'New Order Received! 📦',
                    `New order ${orderNumber} received for: ${prodData.products.join(', ')}. Value: ₹${prodGross}. Please prepare items for pickup.`,
                    'order',
                    '/producer/orders'
                ]
            );
        }

        // 6. Notify Buyer
        await run(
            'INSERT INTO notifications (user_id, title, message, type, link) VALUES (?, ?, ?, ?, ?)',
            [
                req.user.id,
                'Order Confirmed! 🎉',
                `Thank you for your order ${orderNumber}! Payment of ₹${totalAmount} was successful. Tracking #${trackingNumber}.`,
                'order',
                `/orders/track/${orderId}`
            ]
        );

        return res.status(201).json({
            success: true,
            message: 'Order placed successfully! Payment verified.',
            order: {
                id: orderId,
                order_number: orderNumber,
                total_amount: totalAmount,
                subtotal,
                commission_amount: commissionAmount,
                delivery_charge: deliveryCharge,
                tracking_number: trackingNumber,
                status: 'payment_confirmed'
            }
        });
    } catch (error) {
        console.error('createOrder error:', error);
        return res.status(500).json({ success: false, message: 'Failed to process order.' });
    }
};

// 2. Get Buyer Orders (All orders placed by current buyer)
const getBuyerOrders = async (req, res) => {
    try {
        const buyer = req.user.buyer;
        if (!buyer) {
            return res.status(403).json({ success: false, message: 'Unauthorized.' });
        }

        const orders = await all(
            `SELECT 
                o.*,
                d.tracking_number,
                d.courier_name,
                d.current_status as delivery_status,
                d.estimated_delivery
            FROM orders o
            LEFT JOIN deliveries d ON o.id = d.order_id
            WHERE o.buyer_id = ?
            ORDER BY o.created_at DESC`,
            [buyer.id]
        );

        // Attach items for each order
        for (const order of orders) {
            const items = await all(
                `SELECT 
                    oi.*,
                    p.name as product_name,
                    p.image_url as product_image,
                    p.unit as product_unit,
                    pr.business_name as producer_business_name,
                    pr.village as producer_village,
                    pr.district as producer_district,
                    (SELECT rating FROM reviews WHERE product_id = p.id AND buyer_id = ? AND order_id = o.id) as user_review_rating
                FROM order_items oi
                JOIN products p ON oi.product_id = p.id
                JOIN producers pr ON oi.producer_id = pr.id
                JOIN orders o ON oi.order_id = o.id
                WHERE oi.order_id = ?`,
                [buyer.id, order.id]
            );
            order.items = items;
        }

        return res.status(200).json({ success: true, orders });
    } catch (error) {
        console.error('getBuyerOrders error:', error);
        return res.status(500).json({ success: false, message: 'Failed to fetch orders.' });
    }
};

// 3. Get Order Details & 7-Stage Tracking Timeline by Order ID
const getOrderTracking = async (req, res) => {
    try {
        const { id } = req.params;

        const order = await get(
            `SELECT 
                o.*,
                b.full_name as buyer_name,
                b.address as buyer_address,
                b.city as buyer_city,
                b.state as buyer_state,
                b.pincode as buyer_pincode,
                p.transaction_id,
                p.status as payment_txn_status,
                d.tracking_number,
                d.courier_name,
                d.current_status as delivery_status,
                d.pickup_date,
                d.estimated_delivery,
                d.actual_delivery,
                d.notes as delivery_notes
            FROM orders o
            JOIN buyers b ON o.buyer_id = b.id
            LEFT JOIN payments p ON o.id = p.order_id
            LEFT JOIN deliveries d ON o.id = d.order_id
            WHERE o.id = ? OR o.order_number = ?`,
            [id, id]
        );

        if (!order) {
            return res.status(404).json({ success: false, message: 'Order not found.' });
        }

        // Authorization check: buyer can view own, producer can view if has items, admin can view all
        if (req.user.role === 'buyer' && req.user.buyer && order.buyer_id !== req.user.buyer.id) {
            return res.status(403).json({ success: false, message: 'Unauthorized to view this order.' });
        }

        const items = await all(
            `SELECT 
                oi.*,
                p.name as product_name,
                p.image_url as product_image,
                p.unit as product_unit,
                pr.business_name as producer_business_name,
                pr.village as producer_village,
                pr.district as producer_district,
                u.phone as producer_phone
            FROM order_items oi
            JOIN products p ON oi.product_id = p.id
            JOIN producers pr ON oi.producer_id = pr.id
            JOIN users u ON pr.user_id = u.id
            WHERE oi.order_id = ?`,
            [order.id]
        );

        order.items = items;

        // Build 7-stage visual timeline data
        const stages = [
            { stage: 1, key: 'order_placed', label: 'Order Placed', desc: 'Buyer submitted order request' },
            { stage: 2, key: 'payment_confirmed', label: 'Payment Confirmed', desc: 'Simulated payment processed securely' },
            { stage: 3, key: 'producer_notified', label: 'Producer Notified', desc: 'Rural entrepreneur alerted to prepare items' },
            { stage: 4, key: 'product_packed', label: 'Product Packed', desc: 'Crafts/goods packed with eco-packaging' },
            { stage: 5, key: 'picked_up', label: 'Picked Up', desc: 'Cooperative courier collected from village' },
            { stage: 6, key: 'out_for_delivery', label: 'Out for Delivery', desc: 'Local delivery partner dispatched' },
            { stage: 7, key: 'delivered', label: 'Delivered', desc: 'Package safely handed over to buyer' }
        ];

        const statusMap = {
            'order_placed': 1,
            'payment_confirmed': 2,
            'producer_notified': 3,
            'product_packed': 4,
            'picked_up': 5,
            'out_for_delivery': 6,
            'delivered': 7,
            'cancelled': -1
        };

        const currentStageIndex = statusMap[order.status] || 1;

        const timeline = stages.map(s => ({
            ...s,
            isCompleted: currentStageIndex >= s.stage && order.status !== 'cancelled',
            isCurrent: currentStageIndex === s.stage && order.status !== 'cancelled'
        }));

        return res.status(200).json({
            success: true,
            order,
            currentStageIndex,
            timeline
        });
    } catch (error) {
        console.error('getOrderTracking error:', error);
        return res.status(500).json({ success: false, message: 'Failed to fetch order tracking details.' });
    }
};

// 4. Update Order Status (For Producer/Logistics/Admin progression)
const updateOrderStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, notes } = req.body;

        const validStatuses = [
            'order_placed',
            'payment_confirmed',
            'producer_notified',
            'product_packed',
            'picked_up',
            'out_for_delivery',
            'delivered',
            'cancelled'
        ];

        if (!validStatuses.includes(status)) {
            return res.status(400).json({ success: false, message: 'Invalid order status specified.' });
        }

        const order = await get('SELECT * FROM orders WHERE id = ?', [id]);
        if (!order) {
            return res.status(404).json({ success: false, message: 'Order not found.' });
        }

        await run('UPDATE orders SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [status, id]);

        // Update delivery table
        let actualDelivery = null;
        if (status === 'delivered') {
            actualDelivery = new Date().toISOString();
        }

        await run(
            `UPDATE deliveries SET 
                current_status = ?, 
                notes = COALESCE(?, notes),
                actual_delivery = COALESCE(?, actual_delivery),
                updated_at = CURRENT_TIMESTAMP 
             WHERE order_id = ?`,
            [status.replace(/_/g, ' ').toUpperCase(), notes || null, actualDelivery, id]
        );

        // If delivered, mark settlements as processed
        if (status === 'delivered') {
            await run('UPDATE settlements SET status = "processed", settled_at = CURRENT_TIMESTAMP WHERE order_id = ?', [id]);
        }

        // Notify Buyer of status update
        const buyer = await get('SELECT user_id FROM buyers WHERE id = ?', [order.buyer_id]);
        if (buyer) {
            await run(
                'INSERT INTO notifications (user_id, title, message, type, link) VALUES (?, ?, ?, ?, ?)',
                [
                    buyer.user_id,
                    `Order Update: ${status.replace(/_/g, ' ').toUpperCase()}`,
                    `Your order ${order.order_number} status has been updated to ${status.replace(/_/g, ' ')}.`,
                    'order',
                    `/orders/track/${order.id}`
                ]
            );
        }

        return res.status(200).json({
            success: true,
            message: `Order status updated to ${status}.`,
            status
        });
    } catch (error) {
        console.error('updateOrderStatus error:', error);
        return res.status(500).json({ success: false, message: 'Failed to update order status.' });
    }
};

// 5. Cancel Order (Buyer or Admin)
const cancelOrder = async (req, res) => {
    try {
        const { id } = req.params;
        const order = await get('SELECT * FROM orders WHERE id = ?', [id]);

        if (!order) {
            return res.status(404).json({ success: false, message: 'Order not found.' });
        }

        if (order.status === 'delivered' || order.status === 'out_for_delivery') {
            return res.status(400).json({
                success: false,
                message: 'This order is already out for delivery or delivered and cannot be cancelled directly. Please raise a dispute.'
            });
        }

        await run('UPDATE orders SET status = "cancelled", payment_status = "refunded", updated_at = CURRENT_TIMESTAMP WHERE id = ?', [id]);
        await run('UPDATE deliveries SET current_status = "Cancelled", updated_at = CURRENT_TIMESTAMP WHERE order_id = ?', [id]);
        await run('UPDATE settlements SET status = "pending", gross_amount = 0, net_settlement_amount = 0 WHERE order_id = ?', [id]);

        // Restore product stock
        const items = await all('SELECT product_id, quantity FROM order_items WHERE order_id = ?', [id]);
        for (const it of items) {
            await run('UPDATE products SET stock_quantity = stock_quantity + ?, sold_quantity = MAX(0, sold_quantity - ?) WHERE id = ?', [
                it.quantity,
                it.quantity,
                it.product_id
            ]);
        }

        return res.status(200).json({
            success: true,
            message: 'Order cancelled successfully and inventory restored.'
        });
    } catch (error) {
        console.error('cancelOrder error:', error);
        return res.status(500).json({ success: false, message: 'Failed to cancel order.' });
    }
};

module.exports = {
    createOrder,
    getBuyerOrders,
    getOrderTracking,
    updateOrderStatus,
    cancelOrder
};
