const express = require("express");
const dashboardController = require("./controllers");

const router = express.Router();

router.get("/summary", dashboardController.getSummary);

module.exports = router;
