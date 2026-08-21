const { all, get } = require('../config/db');

// Helper to get SQL date condition
const getDateCondition = (range) => {
    switch (range) {
        case 'today':
            return "date(o.created_at) = date('now')";
        case 'this_week':
            return "o.created_at >= datetime('now', '-7 days')";
        case 'this_month':
            return "o.created_at >= datetime('now', '-30 days')";
        case 'this_year':
            return "o.created_at >= datetime('now', '-365 days')";
        default:
            return '1=1';
    }
};

// 1. Comprehensive Analytics & Reports
const getReports = async (req, res) => {
    try {
        const { range = 'this_month' } = req.query;
        const dateCond = getDateCondition(range);

        // 1. Sales Report
        const salesSummary = await get(`
            SELECT 
                COUNT(o.id) as total_orders,
                COALESCE(SUM(o.total_amount), 0) as gross_revenue,
                COALESCE(SUM(o.subtotal), 0) as product_sales,
                COALESCE(SUM(o.commission_amount), 0) as total_commission,
                COALESCE(SUM(o.delivery_charge), 0) as total_delivery_fees,
                COALESCE(AVG(o.total_amount), 0) as average_order_value
            FROM orders o
            WHERE ${dateCond} AND o.status != 'cancelled'
        `);

        // 2. Category Performance Report
        const categoryPerformance = await all(`
            SELECT 
                c.name as category_name,
                COUNT(DISTINCT p.id) as total_products,
                COALESCE(SUM(oi.quantity), 0) as units_sold,
                COALESCE(SUM(oi.subtotal), 0) as revenue
            FROM categories c
            LEFT JOIN products p ON c.id = p.category_id
            LEFT JOIN order_items oi ON p.id = oi.product_id
            LEFT JOIN orders o ON oi.order_id = o.id AND o.status != 'cancelled'
            GROUP BY c.id
            ORDER BY revenue DESC
        `);

        // 3. Top Producer Performance Report
        const producerPerformance = await all(`
            SELECT 
                pr.id,
                pr.full_name,
                pr.business_name,
                pr.village,
                pr.district,
                pr.rating,
                COUNT(DISTINCT oi.order_id) as total_orders,
                COALESCE(SUM(oi.quantity), 0) as total_units_sold,
                COALESCE(SUM(s.gross_amount), 0) as gross_sales,
                COALESCE(SUM(s.commission_deducted), 0) as commission_paid,
                COALESCE(SUM(s.net_settlement_amount), 0) as net_payout
            FROM producers pr
            LEFT JOIN settlements s ON pr.id = s.producer_id
            LEFT JOIN order_items oi ON pr.id = oi.producer_id
            LEFT JOIN orders o ON oi.order_id = o.id AND o.status != 'cancelled'
            WHERE pr.verification_status = 'approved'
            GROUP BY pr.id
            ORDER BY gross_sales DESC
            LIMIT 10
        `);

        // 4. Order Status Breakdown
        const orderStatusBreakdown = await all(`
            SELECT 
                status,
                COUNT(*) as count,
                COALESCE(SUM(total_amount), 0) as total_value
            FROM orders o
            WHERE ${dateCond}
            GROUP BY status
        `);

        // 5. Commission & Settlement Summary
        const settlementSummary = await get(`
            SELECT 
                COUNT(*) as total_settlement_records,
                COALESCE(SUM(gross_amount), 0) as total_gross,
                COALESCE(SUM(commission_deducted), 0) as total_commission_earned,
                COALESCE(SUM(net_settlement_amount), 0) as total_net_disbursed,
                COALESCE(SUM(CASE WHEN status = 'paid' THEN net_settlement_amount ELSE 0 END), 0) as total_paid_out,
                COALESCE(SUM(CASE WHEN status = 'pending' THEN net_settlement_amount ELSE 0 END), 0) as total_pending_payout
            FROM settlements
        `);

        return res.status(200).json({
            success: true,
            range,
            salesSummary: salesSummary || {},
            categoryPerformance,
            producerPerformance,
            orderStatusBreakdown,
            settlementSummary: settlementSummary || {}
        });
    } catch (error) {
        console.error('getReports error:', error);
        return res.status(500).json({ success: false, message: 'Failed to generate analytical reports.' });
    }
};

module.exports = { getReports };
