const { all, get, run } = require('../config/db');

// 1. Get all products (Public marketplace with fair visibility, filters, search & sorting)
const getProducts = async (req, res) => {
    try {
        const { category, search, minPrice, maxPrice, location, sort, featured, limit = 50, page = 1 } = req.query;

        let query = `
            SELECT 
                p.*,
                c.name as category_name,
                c.slug as category_slug,
                pr.business_name as producer_business_name,
                pr.full_name as producer_name,
                pr.village as producer_village,
                pr.district as producer_district,
                pr.state as producer_state,
                pr.verification_status as producer_verification_status,
                pr.rating as producer_rating,
                pr.profile_image as producer_image
            FROM products p
            JOIN producers pr ON p.producer_id = pr.id
            JOIN categories c ON p.category_id = c.id
            WHERE p.is_available = 1 AND p.is_approved = 1 AND pr.verification_status = 'approved'
        `;

        const params = [];

        if (category && category !== 'all') {
            query += ` AND (c.slug = ? OR c.name = ?)`;
            params.push(category, category);
        }

        if (search) {
            query += ` AND (p.name LIKE ? OR p.description LIKE ? OR pr.business_name LIKE ? OR pr.village LIKE ? OR pr.district LIKE ?)`;
            const searchParam = `%${search.trim()}%`;
            params.push(searchParam, searchParam, searchParam, searchParam, searchParam);
        }

        if (minPrice) {
            query += ` AND p.price >= ?`;
            params.push(Number(minPrice));
        }

        if (maxPrice) {
            query += ` AND p.price <= ?`;
            params.push(Number(maxPrice));
        }

        if (location && location !== 'all') {
            query += ` AND (p.location LIKE ? OR pr.district LIKE ? OR pr.state LIKE ?)`;
            const locParam = `%${location.trim()}%`;
            params.push(locParam, locParam, locParam);
        }

        // Sorting logic (Fair visibility by default to ensure equal exposure for small artisans)
        if (sort === 'price_asc') {
            query += ` ORDER BY p.price ASC`;
        } else if (sort === 'price_desc') {
            query += ` ORDER BY p.price DESC`;
        } else if (sort === 'rating') {
            query += ` ORDER BY p.rating DESC, p.review_count DESC`;
        } else if (sort === 'newest') {
            query += ` ORDER BY p.created_at DESC`;
        } else {
            // Fair visibility: distributes products evenly across producers
            query += ` ORDER BY (p.id % 7), p.rating DESC, p.created_at DESC`;
        }

        const offset = (Number(page) - 1) * Number(limit);
        query += ` LIMIT ? OFFSET ?`;
        params.push(Number(limit), offset);

        const products = await all(query, params);

        return res.status(200).json({
            success: true,
            count: products.length,
            page: Number(page),
            products
        });
    } catch (error) {
        console.error('getProducts error:', error);
        return res.status(500).json({ success: false, message: 'Failed to fetch products.' });
    }
};

// 2. Get single product by ID (Public with full producer details and reviews)
const getProductById = async (req, res) => {
    try {
        const { id } = req.params;

        const product = await get(
            `SELECT 
                p.*,
                c.name as category_name,
                c.slug as category_slug,
                pr.id as producer_id,
                pr.business_name as producer_business_name,
                pr.full_name as producer_name,
                pr.village as producer_village,
                pr.district as producer_district,
                pr.state as producer_state,
                pr.coop_member_id as producer_coop_id,
                pr.description as producer_story,
                pr.profile_image as producer_image,
                pr.rating as producer_rating,
                pr.total_reviews as producer_reviews_count,
                pr.verification_status as producer_verification_status
            FROM products p
            JOIN producers pr ON p.producer_id = pr.id
            JOIN categories c ON p.category_id = c.id
            WHERE p.id = ?`,
            [id]
        );

        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found.' });
        }

        // Fetch product reviews
        const reviews = await all(
            `SELECT 
                r.*,
                b.full_name as buyer_name,
                b.city as buyer_city
            FROM reviews r
            JOIN buyers b ON r.buyer_id = b.id
            WHERE r.product_id = ?
            ORDER BY r.created_at DESC`,
            [id]
        );

        // Fetch related products from same category or producer
        const related = await all(
            `SELECT p.*, pr.business_name as producer_business_name, c.name as category_name
            FROM products p
            JOIN producers pr ON p.producer_id = pr.id
            JOIN categories c ON p.category_id = c.id
            WHERE (p.category_id = ? OR p.producer_id = ?) AND p.id != ? AND p.is_available = 1
            LIMIT 4`,
            [product.category_id, product.producer_id, id]
        );

        return res.status(200).json({
            success: true,
            product,
            reviews,
            related
        });
    } catch (error) {
        console.error('getProductById error:', error);
        return res.status(500).json({ success: false, message: 'Failed to fetch product details.' });
    }
};

// 3. Create Product (Producer only)
const createProduct = async (req, res) => {
    try {
        const producer = req.user.producer;
        if (!producer) {
            return res.status(403).json({ success: false, message: 'Only registered producers can create products.' });
        }

        if (producer.verification_status !== 'approved') {
            return res.status(403).json({
                success: false,
                message: 'Your account is pending cooperative verification. You can list products once approved.'
            });
        }

        const { name, category_id, description, price, stock_quantity, unit, image_url, location } = req.body;

        if (!name || !category_id || !price || stock_quantity === undefined) {
            return res.status(400).json({
                success: false,
                message: 'Product name, category, price, and stock quantity are required.'
            });
        }

        const prodLocation = location || `${producer.village}, ${producer.district}, ${producer.state}`;
        const prodImage = image_url || 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80';

        const result = await run(
            `INSERT INTO products 
            (producer_id, category_id, name, description, price, stock_quantity, sold_quantity, unit, image_url, location, is_available, is_approved, rating, review_count)
            VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?, ?, 1, 1, 5.0, 0)`,
            [
                producer.id,
                Number(category_id),
                name.trim(),
                description || '',
                Number(price),
                Number(stock_quantity),
                unit || 'piece',
                prodImage,
                prodLocation
            ]
        );

        // Notify producer
        await run(
            'INSERT INTO notifications (user_id, title, message, type, link) VALUES (?, ?, ?, ?, ?)',
            [
                req.user.id,
                'Product Listed Successfully',
                `"${name}" has been published to the marketplace and is now visible to buyers.`,
                'inventory',
                '/producer/products'
            ]
        );

        return res.status(201).json({
            success: true,
            message: 'Product listed successfully!',
            productId: result.lastID
        });
    } catch (error) {
        console.error('createProduct error:', error);
        return res.status(500).json({ success: false, message: 'Failed to create product listing.' });
    }
};

// 4. Update Product (Producer only)
const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const producer = req.user.producer;

        // Verify product belongs to this producer
        const product = await get('SELECT * FROM products WHERE id = ?', [id]);
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found.' });
        }

        if (req.user.role !== 'admin' && product.producer_id !== producer.id) {
            return res.status(403).json({ success: false, message: 'You do not have permission to edit this product.' });
        }

        const { name, category_id, description, price, stock_quantity, unit, image_url, location, is_available } = req.body;

        await run(
            `UPDATE products SET
                name = COALESCE(?, name),
                category_id = COALESCE(?, category_id),
                description = COALESCE(?, description),
                price = COALESCE(?, price),
                stock_quantity = COALESCE(?, stock_quantity),
                unit = COALESCE(?, unit),
                image_url = COALESCE(?, image_url),
                location = COALESCE(?, location),
                is_available = COALESCE(?, is_available),
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ?`,
            [
                name !== undefined ? name.trim() : null,
                category_id !== undefined ? Number(category_id) : null,
                description !== undefined ? description : null,
                price !== undefined ? Number(price) : null,
                stock_quantity !== undefined ? Number(stock_quantity) : null,
                unit !== undefined ? unit : null,
                image_url !== undefined ? image_url : null,
                location !== undefined ? location : null,
                is_available !== undefined ? (is_available ? 1 : 0) : null,
                id
            ]
        );

        return res.status(200).json({
            success: true,
            message: 'Product updated successfully!'
        });
    } catch (error) {
        console.error('updateProduct error:', error);
        return res.status(500).json({ success: false, message: 'Failed to update product.' });
    }
};

// 5. Toggle Product Availability (Producer only)
const toggleAvailability = async (req, res) => {
    try {
        const { id } = req.params;
        const producer = req.user.producer;

        const product = await get('SELECT * FROM products WHERE id = ?', [id]);
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found.' });
        }

        if (req.user.role !== 'admin' && product.producer_id !== producer.id) {
            return res.status(403).json({ success: false, message: 'Unauthorized.' });
        }

        const newStatus = product.is_available === 1 ? 0 : 1;
        await run('UPDATE products SET is_available = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [newStatus, id]);

        return res.status(200).json({
            success: true,
            message: `Product is now ${newStatus === 1 ? 'Available' : 'Unavailable'} for orders.`,
            is_available: newStatus
        });
    } catch (error) {
        console.error('toggleAvailability error:', error);
        return res.status(500).json({ success: false, message: 'Failed to toggle availability.' });
    }
};

// 6. Delete Product (Producer or Admin)
const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const producer = req.user.producer;

        const product = await get('SELECT * FROM products WHERE id = ?', [id]);
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found.' });
        }

        if (req.user.role !== 'admin' && product.producer_id !== producer.id) {
            return res.status(403).json({ success: false, message: 'Unauthorized.' });
        }

        await run('DELETE FROM products WHERE id = ?', [id]);

        return res.status(200).json({
            success: true,
            message: 'Product removed from marketplace.'
        });
    } catch (error) {
        console.error('deleteProduct error:', error);
        return res.status(500).json({ success: false, message: 'Failed to delete product.' });
    }
};

module.exports = {
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
    toggleAvailability,
    deleteProduct
};
