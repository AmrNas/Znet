// controllers/AuthController.js
const User = require('../models/User');
const tokenService = require('../utils/tokenService');
const responseService = require("../utils/responseService");
const asyncHandler = require('../utils/asyncHandler');
const Agent = require('../models/Agent');
const Accountant = require('../models/Accountant');
const Area = require('../models/Area');

class AuthController {
    // Login user
    login = asyncHandler(async (req, res) => {
        const { phone, password } = req.body;

        // Find user
        const user = await User.findOne({ phone }).select('+password');

        if (!user) {
            throw responseService.error(401, 'Invalid credentials', 'AUTH_INVALID_CREDENTIALS');
        }

        // Check if user is active
        if (user.status !== 'active') {
            throw responseService.error(401, 'Account is inactive', 'AUTH_INACTIVE_ACCOUNT');
        }

        // Verify password
        const isValidPassword = await user.comparePassword(password);
        if (!isValidPassword) {
            throw responseService.error(401, 'Invalid credentials', 'AUTH_INVALID_CREDENTIALS');
        }

        // Generate tokens
        const payload = {
            userId: user._id,
            role: user.role,
            phone: user.phone
        };

        const accessToken = tokenService.genrateAccessToken(payload);

        // Update last login
        user.lastLogin = new Date();
        await user.save();

        // Remove password from response
        const userData = user.toObject();
        delete userData.password;

        res.status(200).json(
            responseService.collection(req,
                true,
                'Login successful',
                {
                    accessToken,
                    user: userData
                }
            )
        );
    });

    // Get current user
    getCurrentUser = asyncHandler(async (req, res) => {
        // User is attached by auth middleware
        const user = req.user.toObject();
        
        if (!user) {
            throw responseService.error(401, 'Not authenticated');
        }

        let userData = { ...user };

        // 'admin', 'agent', 'accountant'

        if(user.role === "agent") {
            const area = await Area.findById(userData.assignedAreas[0])
            userData = { ...userData, assignedAreas: area }
        } 

        delete userData.password;

        res.status(200).json(
            responseService.collection(req,
                true,
                'User retrieved successfully',
                userData
            )
        );
    });

    // Logout user
    logout = asyncHandler(async (req, res) => {
        res.status(200).json(
            responseService.collection(req,
                true,
                'Logout successful',
                null
            )
        );
    });

    // Refresh token
    refreshToken = asyncHandler(async (req, res) => {
        const { refreshToken } = req.body;

        if (!refreshToken) {
            throw responseService.error(400, 'Refresh token is required', 'VALIDATION_ERROR');
        }

        // Verify refresh token
        const decoded = tokenService.verifyRefreshToken(refreshToken);
        
        // Check if user still exists and is active
        const user = await User.findById(decoded.userId);
        if (!user || user.status !== 'active') {
            throw responseService.error(401, 'User not found or inactive', 'AUTH_USER_INACTIVE');
        }

        // Generate new tokens
        const payload = {
            userId: user._id,
            role: user.role,
            phone: user.phone
        };

        const newAccessToken = tokenService.genrateAccessToken(payload);
        const newRefreshToken = tokenService.genrateRefreshToken(payload);

        res.status(200).json(
            responseService.collection(req,
                true,
                'Token refreshed successfully',
                {
                    accessToken: newAccessToken,
                    refreshToken: newRefreshToken,
                    user: {
                        id: user._id,
                        name: user.name,
                        phone: user.phone,
                        role: user.role
                    }
                }
            )
        );
    });

    // Update profile
    updateProfile = asyncHandler(async (req, res) => {
        const { name, phone, currentPassword, newPassword } = req.body;
        const userId = req.user._id;

        const user = await User.findById(userId);
        if (!user) {
            throw responseService.error(404, 'User not found', 'NOT_FOUND');
        }

        // Update basic info
        if (name) user.name = name;
        
        if (phone && phone !== user.phone) {
            // Check if phone is already taken
            const existingUser = await User.findOne({ phone, _id: { $ne: userId } });
            if (existingUser) {
                throw responseService.error(400, 'Phone number already in use');
            }
            user.phone = phone;
        }

        // Update password if provided
        if (currentPassword && newPassword) {
            const isValidPassword = await user.comparePassword(currentPassword);
            if (!isValidPassword) {
                throw responseService.error(400, 'Current password is incorrect');
            }
            
            if (newPassword.length < 6) {
                throw responseService.error(400, 'New password must be at least 6 characters');
            }
            
            user.password = newPassword;
        }

        await user.save();

        // Remove password from response
        const userData = user.toObject();
        delete userData.password;

        res.status(200).json(
            responseService.collection(req,
                true,
                'Profile updated successfully',
                { user: userData }
            )
        );
    });

    // Get profile
    getProfile = asyncHandler(async (req, res) => {
        const userId = req.user._id;

        let user = await User.findById(userId);
        if (!user) {
            throw responseService.error(404, 'User not found', 'NOT_FOUND');
        }

        user = user.toObject()
        delete user.password;

        res.status(200).json(
            responseService.collection(req,
                true,
                'Profile retrieved successfully',
                user 
            )
        );
    });
}

module.exports = new AuthController();