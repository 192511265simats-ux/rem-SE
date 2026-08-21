const requireRole = (allowedRoles = []) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ success: false, message: 'Unauthorized. Authentication required.' });
        }

        const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];

        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: `Access denied. This action requires one of the following roles: [${roles.join(', ')}]. Your current role is: ${req.user.role}.`
            });
        }

        // Special check for producer verification
        if (req.user.role === 'producer' && req.user.producer && req.user.producer.verification_status !== 'approved') {
            if (req.path.includes('/products/create') || req.path.includes('/orders/accept')) {
                return res.status(403).json({
                    success: false,
                    message: 'Your producer account is currently pending cooperative verification. You cannot perform this action until verified.'
                });
            }
        }

        next();
    };
};

module.exports = { requireRole };
