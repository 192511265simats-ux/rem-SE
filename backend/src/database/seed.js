const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const { db, exec, run, get, all } = require('../config/db');

async function seedDatabase() {
    console.log('🌱 Starting database initialization & seeding...');

    try {
        // Read and execute schema
        const schemaPath = path.resolve(__dirname, 'schema.sql');
        const schemaSql = fs.readFileSync(schemaPath, 'utf8');
        await exec(schemaSql);
        console.log('✅ Schema executed successfully.');

        // Check if users already exist
        const existingUsers = await get('SELECT COUNT(*) as count FROM users');
        if (existingUsers && existingUsers.count > 0) {
            console.log('⚠️ Database already contains data. Skipping re-seed.');
            return;
        }

        console.log('🔄 Seeding initial realistic demo data...');

        const adminHash = await bcrypt.hash('Admin@123', 10);
        const producerHash = await bcrypt.hash('Producer@123', 10);
        const buyerHash = await bcrypt.hash('Buyer@123', 10);

        // 1. Seed Categories
        const categories = [
            {
                name: 'Fresh Produce',
                slug: 'fresh-produce',
                description: 'Direct farm-fresh vegetables, organic fruits, greens and seasonal harvests from village cultivators.',
                icon: 'Sprout',
                image_url: 'https://images.unsplash.com/photo-1610348725531-843dff563e2c?auto=format&fit=crop&w=600&q=80'
            },
            {
                name: 'Handicrafts',
                slug: 'handicrafts',
                description: 'Exquisite clay pottery, terracotta home decor, brass artifacts, and wooden art created by rural artisans.',
                icon: 'Palette',
                image_url: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=600&q=80'
            },
            {
                name: 'Handloom & Textiles',
                slug: 'handloom-textiles',
                description: 'Traditional cotton sarees, khadi fabrics, organic dhotis and hand-spun rural weavers textiles.',
                icon: 'Scissors',
                image_url: 'https://images.unsplash.com/photo-1606744888344-498238f0103d?auto=format&fit=crop&w=600&q=80'
            },
            {
                name: 'Organic Products',
                slug: 'organic-products',
                description: 'Certified organic native millets, unpolished pulses, herbal teas, and chemical-free whole grains.',
                icon: 'Leaf',
                image_url: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80'
            },
            {
                name: 'Handmade Foods',
                slug: 'handmade-foods',
                description: 'Traditional wood-pressed oils, wild forest raw honey, home-ground masalas, papads and pickles.',
                icon: 'Utensils',
                image_url: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80'
            },
            {
                name: 'Traditional Products',
                slug: 'traditional-products',
                description: 'Palm leaf baskets, coconut shell crafts, ayurvedic herbal soaps and heritage handmade lifestyle items.',
                icon: 'Sparkles',
                image_url: 'https://images.unsplash.com/photo-1590402494682-cd3fb53b1f70?auto=format&fit=crop&w=600&q=80'
            }
        ];

        for (const cat of categories) {
            await run(
                'INSERT INTO categories (name, slug, description, icon, image_url) VALUES (?, ?, ?, ?, ?)',
                [cat.name, cat.slug, cat.description, cat.icon, cat.image_url]
            );
        }
        console.log('✅ Categories seeded.');

        // 2. Seed Admin User
        const adminRes = await run(
            'INSERT INTO users (email, phone, password_hash, role, status) VALUES (?, ?, ?, ?, ?)',
            ['admin@ruralcoop.org', '+919876500001', adminHash, 'admin', 'active']
        );
        const adminUserId = adminRes.lastID;

        // 3. Seed Commission Rate (Default 5% transparent cooperative fee)
        await run(
            'INSERT INTO commissions (rate_percentage, effective_date, description, created_by) VALUES (?, DATE("now"), ?, ?)',
            [5.0, 'Standard transparent cooperative platform fee (SDG 8 fair rate)', adminUserId]
        );

        // 4. Seed Rural Producers
        const producersData = [
            {
                email: 'lakshmi@ruralcoop.org',
                phone: '+919842100001',
                full_name: 'Lakshmi Ramasamy',
                business_name: 'Lakshmi Organic Farms',
                category_id: 1, // Fresh Produce
                village: 'Chinna Manur',
                district: 'Theni',
                state: 'Tamil Nadu',
                pincode: '625515',
                coop_member_id: 'TN-THN-COOP-042',
                description: 'Second-generation organic farming collective practicing regenerative agriculture, vermicomposting, and native seed preservation across 8 acres.',
                profile_image: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=400&q=80',
                verification_status: 'approved',
                rating: 4.9,
                total_reviews: 28
            },
            {
                email: 'murugan@ruralcoop.org',
                phone: '+919842100002',
                full_name: 'Murugan Velayutham',
                business_name: 'Murugan Handicrafts & Terracotta',
                category_id: 2, // Handicrafts
                village: 'Swamimalai',
                district: 'Thanjavur',
                state: 'Tamil Nadu',
                pincode: '612302',
                coop_member_id: 'TN-TNJ-COOP-118',
                description: 'Master terracotta sculptor creating eco-friendly earthen cookware, festive diyas, garden planters, and hand-carved terracotta bells.',
                profile_image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
                verification_status: 'approved',
                rating: 4.8,
                total_reviews: 19
            },
            {
                email: 'meena@ruralcoop.org',
                phone: '+919842100003',
                full_name: 'Meena Soundararajan',
                business_name: 'Meena Handloom Weavers Guild',
                category_id: 3, // Handloom & Textiles
                village: 'Siru Kaveripakkam',
                district: 'Kanchipuram',
                state: 'Tamil Nadu',
                pincode: '631502',
                coop_member_id: 'TN-KPM-COOP-076',
                description: 'Women weavers collective creating 100% pure organic cotton handloom sarees, natural indigo stoles, and hand-spun khadi kurtas.',
                profile_image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80',
                verification_status: 'approved',
                rating: 5.0,
                total_reviews: 34
            },
            {
                email: 'selvam@ruralcoop.org',
                phone: '+919842100004',
                full_name: 'Selvam Natarajan',
                business_name: 'Selvam Rural Foods & Cold Press',
                category_id: 5, // Handmade Foods
                village: 'Kodumudi',
                district: 'Erode',
                state: 'Tamil Nadu',
                pincode: '638151',
                coop_member_id: 'TN-ERD-COOP-205',
                description: 'Specializing in traditional wood-pressed groundnut and sesame oils, raw Western Ghats honey, and heirloom turmeric powder.',
                profile_image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
                verification_status: 'approved',
                rating: 4.9,
                total_reviews: 42
            },
            {
                email: 'anitha@ruralcoop.org',
                phone: '+919842100005',
                full_name: 'Anitha Karuppiah',
                business_name: 'Anitha Artisan Palm Leaf Works',
                category_id: 6, // Traditional Products
                village: 'Kanadukathan',
                district: 'Sivaganga',
                state: 'Tamil Nadu',
                pincode: '630103',
                coop_member_id: 'TN-SVG-COOP-312',
                description: 'Traditional Chettinad palm leaf weavers making biodegradable market totes, dining mats, gift boxes, and eco-friendly home storage.',
                profile_image: 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&w=400&q=80',
                verification_status: 'pending', // Pending Admin verification
                rating: 5.0,
                total_reviews: 0
            }
        ];

        const producerIdMap = {};

        for (const p of producersData) {
            const userRes = await run(
                'INSERT INTO users (email, phone, password_hash, role, status) VALUES (?, ?, ?, ?, ?)',
                [p.email, p.phone, producerHash, 'producer', p.verification_status === 'approved' ? 'active' : 'pending']
            );

            const prodRes = await run(
                `INSERT INTO producers 
                (user_id, full_name, business_name, product_category_id, village, district, state, pincode, coop_member_id, description, profile_image, verification_status, rating, total_reviews)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    userRes.lastID,
                    p.full_name,
                    p.business_name,
                    p.category_id,
                    p.village,
                    p.district,
                    p.state,
                    p.pincode,
                    p.coop_member_id,
                    p.description,
                    p.profile_image,
                    p.verification_status,
                    p.rating,
                    p.total_reviews
                ]
            );

            producerIdMap[p.email] = prodRes.lastID;
        }
        console.log('✅ Producers seeded.');

        // 5. Seed Buyers
        const buyersData = [
            {
                email: 'buyer@gmail.com',
                phone: '+919876543210',
                full_name: 'Priya Sundaram',
                address: 'Flat 4B, Green Meadows, Anna Nagar',
                city: 'Chennai',
                state: 'Tamil Nadu',
                pincode: '600040'
            },
            {
                email: 'arun@gmail.com',
                phone: '+919876543211',
                full_name: 'Arun Kumar',
                address: '12th Cross, Indiranagar',
                city: 'Bengaluru',
                state: 'Karnataka',
                pincode: '560038'
            }
        ];

        const buyerIdMap = {};

        for (const b of buyersData) {
            const userRes = await run(
                'INSERT INTO users (email, phone, password_hash, role, status) VALUES (?, ?, ?, ?, ?)',
                [b.email, b.phone, buyerHash, 'buyer', 'active']
            );

            const buyerRes = await run(
                `INSERT INTO buyers (user_id, full_name, address, city, state, pincode) VALUES (?, ?, ?, ?, ?, ?)`,
                [userRes.lastID, b.full_name, b.address, b.city, b.state, b.pincode]
            );

            buyerIdMap[b.email] = buyerRes.lastID;
        }
        console.log('✅ Buyers seeded.');

        // 6. Seed Products
        const productsData = [
            {
                producer_email: 'lakshmi@ruralcoop.org',
                category_slug: 'fresh-produce',
                name: 'Native Country Organic Tomatoes',
                description: 'Sun-ripened, heirloom country tomatoes grown without synthetic pesticides in the fertile red soil of Theni. High in lycopene with authentic tangy rustic taste.',
                price: 45.0,
                stock_quantity: 120,
                sold_quantity: 45,
                unit: '1 kg pack',
                image_url: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80',
                location: 'Theni, Tamil Nadu',
                rating: 4.9,
                review_count: 14
            },
            {
                producer_email: 'lakshmi@ruralcoop.org',
                category_slug: 'organic-products',
                name: 'Little Millet (Samai) Unpolished Grain',
                description: 'Naturally cultivated drought-resistant native millet, rich in dietary fiber, iron, and slow-release carbohydrates. Perfect for nutritious idlis, dosas, and upma.',
                price: 95.0,
                stock_quantity: 80,
                sold_quantity: 32,
                unit: '1 kg pack',
                image_url: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80',
                location: 'Theni, Tamil Nadu',
                rating: 4.8,
                review_count: 12
            },
            {
                producer_email: 'murugan@ruralcoop.org',
                category_slug: 'handicrafts',
                name: 'Traditional Terracotta Cooking Pot (Curry Meen Chatti)',
                description: 'Hand-thrown on traditional potter wheels using riverbed clay, seasoned with rice water and wood-fired. Enhances food flavor and retains micronutrients naturally.',
                price: 380.0,
                stock_quantity: 25,
                sold_quantity: 18,
                unit: '2 Litre Pot',
                image_url: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=600&q=80',
                location: 'Thanjavur, Tamil Nadu',
                rating: 4.9,
                review_count: 9
            },
            {
                producer_email: 'murugan@ruralcoop.org',
                category_slug: 'handicrafts',
                name: 'Handcrafted Brass Temple Bell with Peacock Top',
                description: 'Panchaloha brass alloy bell cast by traditional temple artisans of Swamimalai. Emits a resonant, sustained acoustic vibration for home puja and meditation.',
                price: 750.0,
                stock_quantity: 15,
                sold_quantity: 8,
                unit: '1 piece',
                image_url: 'https://images.unsplash.com/photo-1610992015732-2449b76344bc?auto=format&fit=crop&w=600&q=80',
                location: 'Thanjavur, Tamil Nadu',
                rating: 5.0,
                review_count: 7
            },
            {
                producer_email: 'meena@ruralcoop.org',
                category_slug: 'handloom-textiles',
                name: 'Handwoven Pure Organic Cotton Saree (Natural Indigo)',
                description: 'Loomed by master women weavers using 80-count combed natural cotton and herbal plant dyes. Extremely breathable, soft on skin, and supports 4 weaver families.',
                price: 1850.0,
                stock_quantity: 12,
                sold_quantity: 15,
                unit: '6.2m with blouse piece',
                image_url: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=600&q=80',
                location: 'Kanchipuram, Tamil Nadu',
                rating: 5.0,
                review_count: 18
            },
            {
                producer_email: 'meena@ruralcoop.org',
                category_slug: 'handloom-textiles',
                name: 'Traditional Hand-spun Khadi Cotton Dhoti & Angavastram',
                description: 'Authentic hand-spun pure white cotton ceremonial dhoti with fine gold zari border, woven with traditional wooden pit looms.',
                price: 620.0,
                stock_quantity: 30,
                sold_quantity: 14,
                unit: '4 Mulam Dhoti set',
                image_url: 'https://images.unsplash.com/photo-1606744888344-498238f0103d?auto=format&fit=crop&w=600&q=80',
                location: 'Kanchipuram, Tamil Nadu',
                rating: 4.8,
                review_count: 8
            },
            {
                producer_email: 'selvam@ruralcoop.org',
                category_slug: 'handmade-foods',
                name: 'Traditional Wood-Pressed (Marachekku) Sesame Oil',
                description: 'Cold-pressed in slow-moving vaagai wood expellers using organic black sesame seeds and palm jaggery. Unrefined, unbleached, retaining natural antioxidants.',
                price: 420.0,
                stock_quantity: 50,
                sold_quantity: 38,
                unit: '1 Litre Glass Bottle',
                image_url: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=600&q=80',
                location: 'Erode, Tamil Nadu',
                rating: 5.0,
                review_count: 22
            },
            {
                producer_email: 'selvam@ruralcoop.org',
                category_slug: 'handmade-foods',
                name: 'Raw Western Ghats Forest Honey',
                description: 'Ethically sourced by indigenous tribal honey hunters from pristine forest canopies. Pure, unheated, unfiltered raw honey rich in natural pollen and enzymes.',
                price: 480.0,
                stock_quantity: 40,
                sold_quantity: 26,
                unit: '500g Glass Jar',
                image_url: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=600&q=80',
                location: 'Erode, Tamil Nadu',
                rating: 4.9,
                review_count: 16
            },
            {
                producer_email: 'selvam@ruralcoop.org',
                category_slug: 'handmade-foods',
                name: 'Heirloom Salem Turmeric Powder (Curcumin 4.5%)',
                description: 'Freshly sun-dried and stone-ground native turmeric rhizomes. High natural curcumin content, zero artificial yellow dyes, ideal for culinary and wellness use.',
                price: 160.0,
                stock_quantity: 90,
                sold_quantity: 40,
                unit: '500g pouch',
                image_url: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=600&q=80',
                location: 'Erode, Tamil Nadu',
                rating: 4.9,
                review_count: 11
            },
            {
                producer_email: 'anitha@ruralcoop.org',
                category_slug: 'traditional-products',
                name: 'Chettinad Handmade Palm Leaf Kottan Basket',
                description: 'Intricately hand-braided palm leaf storage basket crafted by Chettinad women artisans. 100% natural, biodegradable, and decorated with natural mineral dyes.',
                price: 290.0,
                stock_quantity: 20,
                sold_quantity: 0,
                unit: 'Set of 2',
                image_url: 'https://images.unsplash.com/photo-1590402494682-cd3fb53b1f70?auto=format&fit=crop&w=600&q=80',
                location: 'Sivaganga, Tamil Nadu',
                rating: 5.0,
                review_count: 0
            }
        ];

        const productIdMap = {};

        for (const pr of productsData) {
            const cat = await get('SELECT id FROM categories WHERE slug = ?', [pr.category_slug]);
            const prodId = producerIdMap[pr.producer_email];

            const pRes = await run(
                `INSERT INTO products 
                (producer_id, category_id, name, description, price, stock_quantity, sold_quantity, unit, image_url, location, is_available, is_approved, rating, review_count)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1, ?, ?)`,
                [
                    prodId,
                    cat.id,
                    pr.name,
                    pr.description,
                    pr.price,
                    pr.stock_quantity,
                    pr.sold_quantity,
                    pr.unit,
                    pr.image_url,
                    pr.location,
                    pr.rating,
                    pr.review_count
                ]
            );

            productIdMap[pr.name] = { id: pRes.lastID, price: pr.price, producer_id: prodId };
        }
        console.log('✅ Products seeded.');

        // 7. Seed Orders, Order Items, Payments, Deliveries, and Settlements
        const buyerPriyaId = buyerIdMap['buyer@gmail.com'];
        const buyerArunId = buyerIdMap['arun@gmail.com'];

        // Order 1: Delivered Order (Priya Sundaram)
        const honeyProduct = productIdMap['Raw Western Ghats Forest Honey'];
        const sareeProduct = productIdMap['Handwoven Pure Organic Cotton Saree (Natural Indigo)'];
        const subtotal1 = honeyProduct.price * 2 + sareeProduct.price * 1; // 480*2 + 1850 = 2810
        const commission1 = subtotal1 * 0.05; // 140.5
        const delivery1 = 60.0;
        const total1 = subtotal1 + delivery1;

        const order1Res = await run(
            `INSERT INTO orders 
            (order_number, buyer_id, total_amount, subtotal, commission_amount, delivery_charge, delivery_address, city, state, pincode, recipient_name, recipient_phone, payment_method, payment_status, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                'ORD-2026-0819-01',
                buyerPriyaId,
                total1,
                subtotal1,
                commission1,
                delivery1,
                'Flat 4B, Green Meadows, Anna Nagar',
                'Chennai',
                'Tamil Nadu',
                '600040',
                'Priya Sundaram',
                '+919876543210',
                'upi',
                'paid',
                'delivered'
            ]
        );
        const order1Id = order1Res.lastID;

        // Order 1 items
        await run(
            'INSERT INTO order_items (order_id, product_id, producer_id, quantity, unit_price, subtotal, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [order1Id, honeyProduct.id, honeyProduct.producer_id, 2, honeyProduct.price, honeyProduct.price * 2, 'delivered']
        );
        await run(
            'INSERT INTO order_items (order_id, product_id, producer_id, quantity, unit_price, subtotal, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [order1Id, sareeProduct.id, sareeProduct.producer_id, 1, sareeProduct.price, sareeProduct.price * 1, 'delivered']
        );

        // Payment 1
        await run(
            'INSERT INTO payments (order_id, payment_method, transaction_id, amount, status, payment_details) VALUES (?, ?, ?, ?, ?, ?)',
            [order1Id, 'upi', 'UPI-TXN-98421872391', total1, 'success', JSON.stringify({ upi_id: 'priya@okhdfcbank', bank: 'HDFC Bank' })]
        );

        // Delivery 1
        await run(
            `INSERT INTO deliveries 
            (order_id, tracking_number, courier_name, current_status, pickup_date, estimated_delivery, actual_delivery, notes)
            VALUES (?, ?, ?, ?, datetime('now', '-3 days'), datetime('now', '-1 days'), datetime('now', '-1 days'), ?)`,
            [order1Id, 'TRK-RURAL-782910', 'Rural Coop Express Logistics', 'Delivered', 'Delivered safely at front desk']
        );

        // Settlements for Order 1
        // Selvam (Honey)
        const selvamGross = honeyProduct.price * 2;
        const selvamComm = selvamGross * 0.05;
        await run(
            `INSERT INTO settlements (producer_id, order_id, gross_amount, commission_deducted, delivery_deducted, net_settlement_amount, status, reference_id, settled_at)
            VALUES (?, ?, ?, ?, 0, ?, 'paid', 'SETTL-TN-8821', datetime('now', '-1 days'))`,
            [honeyProduct.producer_id, order1Id, selvamGross, selvamComm, selvamGross - selvamComm]
        );

        // Meena (Saree)
        const meenaGross = sareeProduct.price * 1;
        const meenaComm = meenaGross * 0.05;
        await run(
            `INSERT INTO settlements (producer_id, order_id, gross_amount, commission_deducted, delivery_deducted, net_settlement_amount, status, reference_id, settled_at)
            VALUES (?, ?, ?, ?, 0, ?, 'paid', 'SETTL-TN-8822', datetime('now', '-1 days'))`,
            [sareeProduct.producer_id, order1Id, meenaGross, meenaComm, meenaGross - meenaComm]
        );

        // Reviews for delivered items in Order 1
        await run(
            'INSERT INTO reviews (product_id, buyer_id, order_id, rating, comment) VALUES (?, ?, ?, ?, ?)',
            [
                honeyProduct.id,
                buyerPriyaId,
                order1Id,
                5,
                'Outstanding pure forest honey! You can genuinely taste the floral nectar and herbal essence. So happy to support rural beekeepers directly.'
            ]
        );
        await run(
            'INSERT INTO reviews (product_id, buyer_id, order_id, rating, comment) VALUES (?, ?, ?, ?, ?)',
            [
                sareeProduct.id,
                buyerPriyaId,
                order1Id,
                5,
                'The handloom texture and natural indigo color are breathtaking. Knowing this was woven by Meena artisan group makes it deeply special.'
            ]
        );

        // Order 2: In-Transit Order (Arun Kumar)
        const potProduct = productIdMap['Traditional Terracotta Cooking Pot (Curry Meen Chatti)'];
        const oilProduct = productIdMap['Traditional Wood-Pressed (Marachekku) Sesame Oil'];
        const subtotal2 = potProduct.price * 1 + oilProduct.price * 2; // 380 + 840 = 1220
        const commission2 = subtotal2 * 0.05;
        const delivery2 = 50.0;
        const total2 = subtotal2 + delivery2;

        const order2Res = await run(
            `INSERT INTO orders 
            (order_number, buyer_id, total_amount, subtotal, commission_amount, delivery_charge, delivery_address, city, state, pincode, recipient_name, recipient_phone, payment_method, payment_status, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                'ORD-2026-0819-02',
                buyerArunId,
                total2,
                subtotal2,
                commission2,
                delivery2,
                '12th Cross, Indiranagar',
                'Bengaluru',
                'Karnataka',
                '560038',
                'Arun Kumar',
                '+919876543211',
                'card',
                'paid',
                'out_for_delivery'
            ]
        );
        const order2Id = order2Res.lastID;

        await run(
            'INSERT INTO order_items (order_id, product_id, producer_id, quantity, unit_price, subtotal, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [order2Id, potProduct.id, potProduct.producer_id, 1, potProduct.price, potProduct.price * 1, 'in_transit']
        );
        await run(
            'INSERT INTO order_items (order_id, product_id, producer_id, quantity, unit_price, subtotal, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [order2Id, oilProduct.id, oilProduct.producer_id, 2, oilProduct.price, oilProduct.price * 2, 'in_transit']
        );

        await run(
            'INSERT INTO payments (order_id, payment_method, transaction_id, amount, status, payment_details) VALUES (?, ?, ?, ?, ?, ?)',
            [order2Id, 'card', 'CARD-TXN-491028472', total2, 'success', JSON.stringify({ card_brand: 'Visa', last4: '4242' })]
        );

        await run(
            `INSERT INTO deliveries 
            (order_id, tracking_number, courier_name, current_status, pickup_date, estimated_delivery, notes)
            VALUES (?, ?, ?, ?, datetime('now', '-1 days'), datetime('now', '+1 days'), ?)`,
            [order2Id, 'TRK-RURAL-782911', 'Rural Coop Express Logistics', 'Out for Delivery', 'Driver assigned for delivery today']
        );

        // 8. Seed Sample Dispute
        await run(
            `INSERT INTO disputes (order_id, raised_by_user_id, reason, description, status, admin_resolution, resolved_by)
            VALUES (?, ?, ?, ?, 'resolved', ?, ?)`,
            [
                order1Id,
                adminUserId,
                'Packaging feedback inquiry',
                'Buyer inquired about eco-friendly protective packaging for glass honey jars during rainy transit.',
                'Cooperative provided biodegradable corrugation padding guidelines to producer Selvam.',
                adminUserId
            ]
        );

        // 9. Seed Notifications
        const priyaUser = await get('SELECT user_id FROM buyers WHERE id = ?', [buyerPriyaId]);
        const lakshmiUser = await get('SELECT user_id FROM producers WHERE id = ?', [producerIdMap['lakshmi@ruralcoop.org']]);
        const selvamUser = await get('SELECT user_id FROM producers WHERE id = ?', [producerIdMap['selvam@ruralcoop.org']]);

        await run(
            'INSERT INTO notifications (user_id, title, message, type, link) VALUES (?, ?, ?, ?, ?)',
            [
                priyaUser.user_id,
                'Order Delivered Successfully',
                'Your order ORD-2026-0819-01 containing Raw Honey and Handloom Saree has been delivered. Please leave a review!',
                'order',
                '/buyer/orders'
            ]
        );

        await run(
            'INSERT INTO notifications (user_id, title, message, type, link) VALUES (?, ?, ?, ?, ?)',
            [
                selvamUser.user_id,
                'Settlement Transferred to Bank Account',
                'Net payout of ₹912 for Order ORD-2026-0819-01 has been credited to your verified bank account.',
                'settlement',
                '/producer/settlements'
            ]
        );

        await run(
            'INSERT INTO notifications (user_id, title, message, type, link) VALUES (?, ?, ?, ?, ?)',
            [
                adminUserId,
                'New Producer Registration Pending Verification',
                'Anitha Karuppiah (Anitha Artisan Palm Leaf Works) submitted registration for cooperative verification.',
                'verification',
                '/admin/producers'
            ]
        );

        console.log('✅ Demo seed completed successfully!');
        console.log('\n========================================');
        console.log('🎉 SEED CREDENTIALS READY:');
        console.log('👑 Admin:     admin@ruralcoop.org   / Admin@123');
        console.log('🌾 Producer:  lakshmi@ruralcoop.org / Producer@123 (Approved)');
        console.log('🌾 Producer:  meena@ruralcoop.org   / Producer@123 (Approved)');
        console.log('🌾 Producer:  selvam@ruralcoop.org  / Producer@123 (Approved)');
        console.log('🌾 Producer:  anitha@ruralcoop.org  / Producer@123 (Pending)');
        console.log('🛒 Buyer:     buyer@gmail.com       / Buyer@123');
        console.log('========================================\n');

    } catch (error) {
        console.error('❌ Database seed failed:', error);
    }
}

if (require.main === module) {
    seedDatabase().then(() => {
        process.exit(0);
    });
}

module.exports = seedDatabase;
