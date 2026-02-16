const express = require("express");
const { auth, role } = require("../middlewares/auth");
const exportController = require("../controllers/export.controller");
const isMongoId = require("../middlewares/id");
const router = express.Router();

router.use(auth, role("admin", "accountant"))

router.get("/payments", exportController.exportPayments);

router.get("/subscribers", exportController.exportUsers);

router.get("/payments/area/:id", [isMongoId], exportController.exportPaymentsByArea);

router.get("/subscribers/area/:id", [isMongoId], exportController.exportUsersByArea);

module.exports = router;