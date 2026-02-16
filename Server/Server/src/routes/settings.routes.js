const express = require("express");
const router = express.Router();
const settingController = require("../controllers/setting.controller");
const { auth, role } = require("../middlewares/auth");
const handleValidationErrors = require("../middlewares/validate");
const { updateExchangeRateValidate, updateMessageValidate } = require("../validation/setting")

router.use(auth);

router.get("/", settingController.getSettings);

router.use(role("admin"));

router.put("/", [...updateExchangeRateValidate, handleValidationErrors], settingController.updateExchangeRate);

router.put("/message", [...updateMessageValidate, handleValidationErrors], settingController.updateMessage);

module.exports = router;