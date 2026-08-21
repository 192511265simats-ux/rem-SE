const { all, get, run } = require('../config/db');

// List all categories with product counts
const getCategories = async (req, res) => {
    try {
        const categories = await all(`
            SELECT 
                c.*,
                COUNT(p.id) as product_count
            FROM categories c
            LEFT JOIN products p ON c.id = p.category_id AND p.is_available = 1 AND p.is_approved = 1
            GROUP BY c.id
            ORDER BY c.id ASC
        `);
        return res.status(200).json({ success: true, categories });
    } catch (error) {
        console.error('getCategories error:', error);
        return res.status(500).json({ success: false, message: 'Failed to fetch categories.' });
    }
};

// Get single category by slug
const getCategoryBySlug = async (req, res) => {
    try {
        const { slug } = req.params;
        const category = await get('SELECT * FROM categories WHERE slug = ?', [slug]);
        if (!category) {
            return res.status(404).json({ success: false, message: 'Category not found.' });
        }
        return res.status(200).json({ success: true, category });
    } catch (error) {
        console.error('getCategoryBySlug error:', error);
        return res.status(500).json({ success: false, message: 'Failed to fetch category details.' });
    }
};

module.exports = {
    getCategories,
    getCategoryBySlug
};
