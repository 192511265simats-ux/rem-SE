const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { get, run, all } = require('../config/db');

// Helper to generate JWT
const generateToken = (user) => {
    return jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET || 'rural_secret',
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
};

// 1. Register Buyer
const registerBuyer = async (req, res) => {
    try {
        const { full_name, email, phone, password, address, city, state, pincode } = req.body;

        if (!full_name || !email || !phone || !password) {
            return res.status(400).json({ success: false, message: 'Please provide full name, email, phone number, and password.' });
        }

        // Check if user already exists
        const existing = await get('SELECT id FROM users WHERE email = ? OR phone = ?', [email.toLowerCase(), phone]);
        if (existing) {
            return res.status(400).json({ success: false, message: 'An account with this email or phone number already exists.' });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        // Create User
        const userRes = await run(
            'INSERT INTO users (email, phone, password_hash, role, status) VALUES (?, ?, ?, "buyer", "active")',
            [email.toLowerCase(), phone, passwordHash]
        );
        const userId = userRes.lastID;

        // Create Buyer Profile
        const buyerRes = await run(
            'INSERT INTO buyers (user_id, full_name, address, city, state, pincode) VALUES (?, ?, ?, ?, ?, ?)',
            [userId, full_name, address || '', city || '', state || '', pincode || '']
        );

        // Welcome Notification
        await run(
            'INSERT INTO notifications (user_id, title, message, type, link) VALUES (?, ?, ?, ?, ?)',
            [userId, 'Welcome to Rural Entrepreneurship Marketplace!', 'Your buyer account has been created. Start exploring authentic direct products from rural artisans and farmers.', 'system', '/buyer/dashboard']
        );

        const token = generateToken({ id: userId, email: email.toLowerCase(), role: 'buyer' });

        return res.status(201).json({
            success: true,
            message: 'Buyer registration successful!',
            token,
            user: {
                id: userId,
                email: email.toLowerCase(),
                phone,
                role: 'buyer',
                status: 'active',
                buyerId: buyerRes.lastID,
                name: full_name
            }
        });
    } catch (error) {
        console.error('Buyer registration error:', error);
        return res.status(500).json({ success: false, message: 'Internal server error during buyer registration.' });
    }
};

// 2. Register Rural Producer (Starts in PENDING state)
const registerProducer = async (req, res) => {
    try {
        const {
            full_name,
            business_name,
            email,
            phone,
            password,
            product_category_id,
            village,
            district,
            state,
            pincode,
            coop_member_id,
            description,
            profile_image
        } = req.body;

        if (!full_name || !business_name || !email || !phone || !password || !village || !district || !state || !coop_member_id) {
            return res.status(400).json({
                success: false,
                message: 'All core producer fields including Cooperative Member ID, village, and business name are required.'
            });
        }

        const existing = await get('SELECT id FROM users WHERE email = ? OR phone = ?', [email.toLowerCase(), phone]);
        if (existing) {
            return res.status(400).json({ success: false, message: 'An account with this email or phone number already exists.' });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        // Create user with 'pending' status
        const userRes = await run(
            'INSERT INTO users (email, phone, password_hash, role, status) VALUES (?, ?, ?, "producer", "pending")',
            [email.toLowerCase(), phone, passwordHash]
        );
        const userId = userRes.lastID;

        // Create Producer record with 'pending' verification status
        const prodRes = await run(
            `INSERT INTO producers 
            (user_id, full_name, business_name, product_category_id, village, district, state, pincode, coop_member_id, description, profile_image, verification_status, rating, total_reviews)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, "pending", 5.0, 0)`,
            [
                userId,
                full_name,
                business_name,
                product_category_id || null,
                village,
                district,
                state,
                pincode || '',
                coop_member_id,
                description || '',
                profile_image || 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=400&q=80'
            ]
        );

        // Notify Admin of new registration
        const admins = await all('SELECT id FROM users WHERE role = "admin"');
        for (const admin of admins) {
            await run(
                'INSERT INTO notifications (user_id, title, message, type, link) VALUES (?, ?, ?, ?, ?)',
                [
                    admin.id,
                    'New Producer Awaiting Verification',
                    `${business_name} (${full_name}) from ${village}, ${district} submitted registration with Cooperative ID: ${coop_member_id}.`,
                    'verification',
                    '/admin/producers'
                ]
            );
        }

        // Producer welcome notification
        await run(
            'INSERT INTO notifications (user_id, title, message, type, link) VALUES (?, ?, ?, ?, ?)',
            [
                userId,
                'Registration Submitted for Cooperative Review',
                'Your rural producer account is awaiting verification by the Cooperative Administrator. You will receive notification once approved.',
                'system',
                '/producer/dashboard'
            ]
        );

        const token = generateToken({ id: userId, email: email.toLowerCase(), role: 'producer' });

        return res.status(201).json({
            success: true,
            message: 'Registration submitted successfully. Your account is waiting for cooperative verification.',
            token,
            user: {
                id: userId,
                email: email.toLowerCase(),
                phone,
                role: 'producer',
                status: 'pending',
                producerId: prodRes.lastID,
                name: full_name,
                businessName: business_name,
                verificationStatus: 'pending'
            }
        });
    } catch (error) {
        console.error('Producer registration error:', error);
        return res.status(500).json({ success: false, message: 'Internal server error during producer registration.' });
    }
};

// 3. User Login (Supports Email or Phone + Optional Role check)
const login = async (req, res) => {
    try {
        const { identifier, password, selectedRole } = req.body;

        if (!identifier || !password) {
            return res.status(400).json({ success: false, message: 'Please provide your email/phone and password.' });
        }

        const cleanIdentifier = identifier.trim().toLowerCase();

        // Lookup user by email or phone
        const user = await get(
            'SELECT id, email, phone, password_hash, role, status FROM users WHERE LOWER(email) = ? OR phone = ?',
            [cleanIdentifier, identifier.trim()]
        );

        if (!user) {
            return res.status(401).json({ success: false, message: 'Invalid credentials. User account not found.' });
        }

        // Verify password
        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: 'Invalid password. Please check and try again.' });
        }

        if (user.status === 'suspended') {
            return res.status(403).json({
                success: false,
                message: 'Your account has been suspended by the cooperative administrator. Please contact support.'
            });
        }

        // If user explicitly selected a role tab, verify match
        if (selectedRole && selectedRole.toLowerCase() !== user.role.toLowerCase()) {
            return res.status(400).json({
                success: false,
                message: `This account is registered as a ${user.role.toUpperCase()}, not as a ${selectedRole.toUpperCase()}. Please select the correct role tab.`
            });
        }

        // Fetch role profile
        let profile = null;
        let redirectPath = '/';

        if (user.role === 'buyer') {
            profile = await get('SELECT id, full_name, address, city, state, pincode FROM buyers WHERE user_id = ?', [user.id]);
            redirectPath = '/buyer/dashboard';
        } else if (user.role === 'producer') {
            profile = await get(
                'SELECT id, full_name, business_name, product_category_id, village, district, state, pincode, coop_member_id, verification_status, rating, total_reviews, profile_image FROM producers WHERE user_id = ?',
                [user.id]
            );
            redirectPath = '/producer/dashboard';
        } else if (user.role === 'admin') {
            redirectPath = '/admin/dashboard';
        }

        const token = generateToken(user);

        return res.status(200).json({
            success: true,
            message: 'Login successful!',
            token,
            user: {
                id: user.id,
                email: user.email,
                phone: user.phone,
                role: user.role,
                status: user.status,
                profile,
                name: profile ? profile.full_name : 'Administrator',
                redirectPath
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        return res.status(500).json({ success: false, message: 'Internal server error during login.' });
    }
};

// 4. Get Current Authenticated User (Me)
const getMe = async (req, res) => {
    try {
        const user = req.user;
        let profile = null;
        let redirectPath = '/';

        if (user.role === 'buyer') {
            profile = await get('SELECT id, full_name, address, city, state, pincode FROM buyers WHERE user_id = ?', [user.id]);
            redirectPath = '/buyer/dashboard';
        } else if (user.role === 'producer') {
            profile = await get(
                'SELECT id, full_name, business_name, product_category_id, village, district, state, pincode, coop_member_id, verification_status, rating, total_reviews, profile_image, description FROM producers WHERE user_id = ?',
                [user.id]
            );
            redirectPath = '/producer/dashboard';
        } else if (user.role === 'admin') {
            redirectPath = '/admin/dashboard';
        }

        return res.status(200).json({
            success: true,
            user: {
                id: user.id,
                email: user.email,
                phone: user.phone,
                role: user.role,
                status: user.status,
                profile,
                name: profile ? profile.full_name : 'Administrator',
                redirectPath
            }
        });
    } catch (error) {
        console.error('getMe error:', error);
        return res.status(500).json({ success: false, message: 'Error retrieving user profile.' });
    }
};

module.exports = {
    registerBuyer,
    registerProducer,
    login,
    getMe
};
