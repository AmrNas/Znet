const express = require("express");
const devController = require("../controllers/dev.controller");
const dev = require("../middlewares/dev");
const router = express.Router();

router.use(dev);

router.get("/subscribers", devController.getSubscribersWithDetails)

router.post("/subscribers", devController.handleAllSubscribersWithoutReminder);

module.exports = router;
