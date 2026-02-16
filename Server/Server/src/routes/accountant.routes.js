const express = require("express");
const { auth, role } = require("../middlewares/auth");
const accountantController = require("../controllers/accountant.controller");
const isMongoId = require("../middlewares/id");
const settingController = require("../controllers/setting.controller");
const adminController = require("../controllers/admin.controller");
const { canMakeReset, canUpdateExchange } = require("../middlewares/accountant");
const { pageQuery } = require("../middlewares/query");
const handleValidationErrors = require("../middlewares/validate");
const { updateExchangeRateValidate } = require("../validation/setting");
const subscriberController = require("../controllers/subscriber.controller");
const router = express.Router();

router.use(auth, role("accountant"));

// Accountant
router.get("/agents", accountantController.getAgentsWithPayments);

router.get("/payments", accountantController.getPayments);

router.get("/payments/filter", adminController.getAllPayments);

router.get("/agents/:id", [isMongoId], accountantController.getAgentById);

router.get("/summary", accountantController.getSummary);

router.get("/subscribers/not-paid", [pageQuery], subscriberController.getNotPayedSubscribers);

router.get("/areas", [pageQuery], adminController.getAllAreas);

router.get("/areas/:id", [isMongoId], adminController.getAreaById);

router.get("/settlement/area/:id", [isMongoId], adminController.getAllSettlementsByArea);

router.get("/summary", accountantController.getSummary);

router.put("/settlements/:id/marked", [isMongoId], accountantController.markPayment);

router.put("/payments/received/:id", [isMongoId, canMakeReset], adminController.receivedPaymentFromAgent);

router.put("/exchangeRate", [canUpdateExchange, ...updateExchangeRateValidate, handleValidationErrors], settingController.updateExchangeRate);

module.exports = router;