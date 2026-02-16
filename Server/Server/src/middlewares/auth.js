// middleware/auth.js
const tokenService = require('../utils/tokenService');
const responseService = require('../utils/responseService');
const User = require('../models/User');

const auth = async (req, res, next) => {
    try {
        // Get token from Authorization header
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw responseService.error(401, 'No token provided', 'AUTH_NO_TOKEN');
        }

        const token = authHeader.split(' ')[1];

        // Verify access token
        const decoded = tokenService.verifyAccessToken(token);
        
        // Find user
        const user = await User.findById(decoded.userId).select("-__v -password");
        if (!user || user.status !== 'active') {
            throw responseService.error(401, 'User not found or inactive', 'AUTH_USER_INACTIVE');
        }

        // Attach user to request
        req.user = user;
        next();
    } catch (error) {
        // Handle token errors
        if (error.message === 'Access Token Expired') {
            return next(responseService.error(401, 'Access token expired', 'TOKEN_EXPIRED'));
        }
        
        if (error.message === 'Invalid Access Token') {
            return next(responseService.error(401, 'Invalid token', 'INVALID_TOKEN'));
        }
        
        next(error);
    }
};

// Role-based middleware
const role = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return next(responseService.error(401, 'Not authenticated', 'AUTH_NOT_AUTHENTICATED'));
        }

        if (!allowedRoles.includes(req.user.role)) {
            return next(responseService.error(403, 'Access denied. Insufficient permissions.', 'ACCESS_DENIED'));
        }

        next();
    };
};

// Optional auth middleware (for routes that can work with or without auth)
const optionalAuth = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        
        if (authHeader && authHeader.startsWith('Bearer ')) {
            const token = authHeader.split(' ')[1];
            const decoded = tokenService.verifyAccessToken(token);
            
            const user = await User.findById(decoded.userId);
            if (user && user.status === 'active') {
                req.user = user;
            }
        }
        
        next();
    } catch (error) {
        // If token is invalid, just continue without user
        next();
    }
};

module.exports = { auth, role, optionalAuth };