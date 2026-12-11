const express = require("express");
const { verifytoken, verifyAdminOrEmployee } = require("../middlewares/auth");
const { get_all_doctors } = require("../controllers/doctor.controller");

const router = express.Router();

router.get("/", verifytoken, verifyAdminOrEmployee, get_all_doctors);

module.exports = router;
