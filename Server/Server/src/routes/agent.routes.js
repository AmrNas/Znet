const express = require("express");
const { auth, role } = require("../middlewares/auth");
const { agentCanViewTowers } = require("../middlewares/agent");
const handleValidationErrors = require("../middlewares/validate");
const agentController = require("../controllers/agent.controller");
const { createPaymentValidation } = require("../validation/agent");
const { pageQuery } = require("../middlewares/query");
const router = express.Router();

router.use(auth, role("agent"));

router.post("/payments/:subscriber", [...createPaymentValidation, handleValidationErrors], agentController.addPayment);

router.get("/plans", agentController.getAllPlans);

router.get("/payments", agentController.getPayments);

router.get("/subscribers", [pageQuery], agentController.getMySubscribers);

router.get("/subscribers/not-paid", [pageQuery], agentController.getMyNotPaidSubscribers);

router.get("/towers", [pageQuery, agentCanViewTowers], agentController.getAllTowers);

module.exports = router;