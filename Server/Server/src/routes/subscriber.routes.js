const express = require("express");
const router = express.Router();
const subscriberController = require("../controllers/subscriber.controller");
const { pageQuery } = require("../middlewares/query");
const handleValidationErrors = require("../middlewares/validate");
const { auth, role } = require("../middlewares/auth");
const { createSubscriberValidation, updateSubscriberValidation } = require("../validation/subscriber");
const isMongoId = require("../middlewares/id");

router.use(auth, role("admin")) 

// Subscribers
router.get("/", [pageQuery], subscriberController.getAllSubscribers);

router.get("/area/:id", [isMongoId, pageQuery], subscriberController.getSubscriberByArea);

router.get("/not-paid", [pageQuery], subscriberController.getNotPayedSubscribers);

router.get("/:id", [isMongoId], subscriberController.getSubscriberById);

router.post("/", [...createSubscriberValidation,handleValidationErrors], subscriberController.createSubscriber);

router.put("/:id", [isMongoId, ...updateSubscriberValidation,handleValidationErrors], subscriberController.updateSubscriber);

router.put("/whatsapp/:id", [isMongoId], subscriberController.toggleWhatsappRemindersToSubscriber);

router.delete("/:id", [isMongoId], subscriberController.deleteSubscriberById);

module.exports = router;

