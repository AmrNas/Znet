const express = require("express");
const router = express.Router();
const freeSubscriberController = require("../controllers/freesubscriber.controller");
const { auth, role } = require("../middlewares/auth");
const isMongoId = require("../middlewares/id");
const { pageQuery } = require("../middlewares/query");
const { createFreeSubscriberValidation, updateFreeSubscriberValidation } = require("../validation/freeSubscriber");
const handleValidationErrors = require("../middlewares/validate");

router.use(auth, role("admin"));

router.get('/', [pageQuery], freeSubscriberController.getAll)

router.get('/:id', [isMongoId], freeSubscriberController.getById)

router.post('/', [...createFreeSubscriberValidation, handleValidationErrors], freeSubscriberController.add)

router.put('/upgrade/:id', [isMongoId], freeSubscriberController.upgrade)

router.put('/:id', [isMongoId,...updateFreeSubscriberValidation, handleValidationErrors], freeSubscriberController.update)

router.delete('/:id', [isMongoId], freeSubscriberController.deleteById)

module.exports = router;