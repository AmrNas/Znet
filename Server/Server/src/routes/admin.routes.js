const express = require("express");
const router = express.Router();
const adminController = require("../controllers/admin.controller");
const { auth, role } = require("../middlewares/auth");
const { createAgentValidation, updateUserValidation, createTowerValidation, 
    updatePlanValidation, addSectionToTowerValidation, createMessageValidation, 
    createAccountantValidation, createPlanValidation, unactivePlanValidation,
    createAreaValidation, updateTowerValidation, updateAreaValidation, 
    updateSectionValidation,
    updateAgentValidation} = require("../validation/admin")
const handleValidationErrors = require("../middlewares/validate");
const { pageQuery } = require("../middlewares/query");
const isMongoId = require("../middlewares/id");

router.use(auth, role("admin"));

// Users
router.get("/users/:id", [isMongoId], adminController.getUserById)

router.put("/users/:id", [isMongoId, ...updateUserValidation, handleValidationErrors], adminController.updateUser)

router.put("/users/:id/status", [isMongoId], adminController.updateUserStatus)

// Agents
router.post("/agents", [...createAgentValidation, handleValidationErrors], adminController.createAgent);

router.put("/agents/:id", [...updateAgentValidation, handleValidationErrors], adminController.updateAgent);

router.get("/agents", [pageQuery], adminController.getAllAgents)

router.delete("/agents/:id", [isMongoId], adminController.deleteAgent)

router.get("/agents/poor", [pageQuery], adminController.getAllPoorAgents)

router.put("/agents/canViewTowers/:id", [isMongoId], adminController.toggleViewTowersToAgent)

// Settlements
router.get("/settlements", [pageQuery], adminController.getAllSettlements);

router.get("/settlement/area/:id", [isMongoId], adminController.getAllSettlementsByArea);

router.put("/settlements/:id/received", [isMongoId], adminController.receivedPaymentFromAgent)

// payments
router.get("/payments", [pageQuery], adminController.getAllPayments);

router.delete("/payments/:id", [isMongoId], adminController.deletePayment);

// Accountants
router.get("/accountants", adminController.getAccountants);

router.post("/accountants", [...createAccountantValidation, handleValidationErrors], adminController.createAccountant);

router.put("/accountants/makeReset/:id", [isMongoId], adminController.toggleMakeReset);

router.put("/accountants/handleExchangeRate/:id", [isMongoId], adminController.togglehandleExchangeRate);

// Areas
router.get("/areas", [pageQuery], adminController.getAllAreas);

router.get("/areas/:id", [isMongoId], adminController.getAreaById);

router.post("/areas", [...createAreaValidation, handleValidationErrors], adminController.createArea);

router.put("/areas/:id", [isMongoId, updateAreaValidation, handleValidationErrors], adminController.updateArea);

// Towers
router.get("/towers", [pageQuery], adminController.getAllTowers);

router.get("/towers/:id", [isMongoId], adminController.getTowerById);

router.post("/towers", [...createTowerValidation, handleValidationErrors], adminController.createTower);

router.put("/towers/:id", [isMongoId, updateTowerValidation, handleValidationErrors], adminController.updateTower);

router.delete("/towers/:id", [isMongoId], adminController.deleteTower);

// Sections
router.put("/towers/:id/sections", [...addSectionToTowerValidation, handleValidationErrors], adminController.addSectionToTower);

router.get("/sections", adminController.getAllSections);

router.put("/sections/:id", [isMongoId, ...updateSectionValidation, handleValidationErrors], adminController.updateSection);

// Plans
router.get("/plans", adminController.getAllPlans);

router.get("/plans/:id", [isMongoId], adminController.getPlanDetails);

router.post("/plans", [...createPlanValidation, handleValidationErrors], adminController.createPlan);

router.put("/plans/:id", [isMongoId, ...updatePlanValidation, handleValidationErrors], adminController.updatePlan);

router.put("/plans/:id/unactive", [...unactivePlanValidation, handleValidationErrors], adminController.unactivePlan);

router.put("/plans/:id/active", [...unactivePlanValidation, handleValidationErrors], adminController.activePlan);

router.delete("/plans/:id", [isMongoId], adminController.deletePlan);

// Messages
router.get("/messages", [pageQuery], adminController.getAllMessages);

router.post("/messages", [...createMessageValidation, handleValidationErrors], adminController.createMessage);

// Statistics
router.get("/statistics", adminController.getAllStatistics);

module.exports = router;