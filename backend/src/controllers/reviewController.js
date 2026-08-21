const { all, get, run } = require('../config/db');

// 1. Submit a Review (Only for delivered orders)
const createReview = async (req, res) => {
    try {
        const buyer = req.user.buyer;
        if (!buyer) {
            return res.status(403).json({ success: false, message: 'Only registered buyers can leave reviews.' });
        }

        const { product_id, order_id, rating, comment } = req.body;

        if (!product_id || !rating || rating < 1 || rating > 5) {
            return res.status(400).json({ success: false, message: 'Please provide a valid rating between 1 and 5 stars.' });
        }

        // Verify that the buyer purchased this product in a delivered order
        const eligibleOrder = await get(
            `SELECT o.id, o.status 
             FROM orders o
             JOIN order_items oi ON o.id = oi.order_id
             WHERE o.buyer_id = ? AND oi.product_id = ? AND o.status = 'delivered'`,
            [buyer.id, product_id]
        );

        if (!eligibleOrder) {
            return res.status(403).json({
                success: false,
                message: 'You can only review products that have been delivered to you from completed orders.'
            });
        }

        const validOrderId = order_id || eligibleOrder.id;

        // Check if review already exists for this order & product
        const existingReview = await get(
            'SELECT id FROM reviews WHERE product_id = ? AND buyer_id = ? AND order_id = ?',
            [product_id, buyer.id, validOrderId]
        );

        if (existingReview) {
            await run(
                'UPDATE reviews SET rating = ?, comment = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
                [Number(rating), comment || '', existingReview.id]
            );
        } else {
            await run(
                'INSERT INTO reviews (product_id, buyer_id, order_id, rating, comment) VALUES (?, ?, ?, ?, ?)',
                [product_id, buyer.id, validOrderId, Number(rating), comment || '']
            );
        }

        // Recalculate average rating & review count for the product
        const prodStats = await get(
            'SELECT AVG(rating) as avg_rating, COUNT(*) as count FROM reviews WHERE product_id = ?',
            [product_id]
        );

        const newAvg = prodStats ? Number(prodStats.avg_rating.toFixed(1)) : 5.0;
        const newCount = prodStats ? prodStats.count : 1;

        await run(
            'UPDATE products SET rating = ?, review_count = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
            [newAvg, newCount, product_id]
        );

        // Recalculate producer rating
        const product = await get('SELECT producer_id FROM products WHERE id = ?', [product_id]);
        if (product) {
            const producerStats = await get(
                `SELECT AVG(r.rating) as avg_rating, COUNT(r.id) as count 
                 FROM reviews r
                 JOIN products p ON r.product_id = p.id
                 WHERE p.producer_id = ?`,
                [product.producer_id]
            );

            const producerAvg = producerStats && producerStats.avg_rating ? Number(producerStats.avg_rating.toFixed(1)) : 5.0;
            const producerCount = producerStats ? producerStats.count : 0;

            await run(
                'UPDATE producers SET rating = ?, total_reviews = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
                [producerAvg, producerCount, product.producer_id]
            );
        }

        return res.status(201).json({
            success: true,
            message: 'Thank you! Your verified review and rating have been recorded.',
            rating: newAvg,
            review_count: newCount
        });
    } catch (error) {
        console.error('createReview error:', error);
        return res.status(500).json({ success: false, message: 'Failed to submit review.' });
    }
};

// 2. Get Product Reviews
const getProductReviews = async (req, res) => {
    try {
        const { productId } = req.params;

        const reviews = await all(
            `SELECT 
                r.*,
                b.full_name as buyer_name,
                b.city as buyer_city
             FROM reviews r
             JOIN buyers b ON r.buyer_id = b.id
             WHERE r.product_id = ?
             ORDER BY r.created_at DESC`,
            [productId]
        );

        const ratingSummary = await get(
            `SELECT 
                AVG(rating) as average,
                COUNT(*) as total,
                SUM(CASE WHEN rating = 5 THEN 1 ELSE 0 END) as stars_5,
                SUM(CASE WHEN rating = 4 THEN 1 ELSE 0 END) as stars_4,
                SUM(CASE WHEN rating = 3 THEN 1 ELSE 0 END) as stars_3,
                SUM(CASE WHEN rating = 2 THEN 1 ELSE 0 END) as stars_2,
                SUM(CASE WHEN rating = 1 THEN 1 ELSE 0 END) as stars_1
             FROM reviews 
             WHERE product_id = ?`,
            [productId]
        );

        return res.status(200).json({
            success: true,
            reviews,
            summary: ratingSummary || { average: 5.0, total: 0 }
        });
    } catch (error) {
        console.error('getProductReviews error:', error);
        return res.status(500).json({ success: false, message: 'Failed to fetch reviews.' });
    }
};

module.exports = {
    createReview,
    getProductReviews
};
