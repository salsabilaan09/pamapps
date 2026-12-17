const express = require("express");
const divisiController = require("./controllers");

const router = express.Router();

router.get("/", divisiController.listDivisi);

module.exports = router;
