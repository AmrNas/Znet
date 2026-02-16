const express = require("express");
const router = express.Router();
const authController = require("../controllers/auth.controller");
const { auth } = require("../middlewares/auth");
const { loginValidation } = require("../validation/auth");
const handleValidationErrors = require("../middlewares/validate");

// Public routes
router.post("/login", [...loginValidation, handleValidationErrors], authController.login);

// Protected routes
router.get("/me", [auth], authController.getCurrentUser);
router.post("/logout", [auth], authController.logout);
router.get("/profile", [auth], authController.getProfile);
router.put("/profile", [auth], authController.updateProfile);

// Admin-only routes
//router.get("/admin/users", authMiddleware, requireRole('admin'), /* controller for getting all users */);

module.exports = router;