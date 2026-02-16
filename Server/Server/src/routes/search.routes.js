const express = require("express");
const router = express.Router();
const searchController = require("../controllers/search.controller");
const { auth, role } = require("../middlewares/auth");

router.use(auth, role("admin", "accountant"));

router.get('/subscribers', searchController.subscribers)

router.get('/agents', searchController.agents)

router.get('/areas', searchController.areas)

router.get('/towers', searchController.towers)

router.get('/plans', searchController.plans)

module.exports = router;