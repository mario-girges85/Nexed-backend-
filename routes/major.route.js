const express = require("express");
const {
  new_major,
  get_all_majors,
  get_major,
  update_major,
  delete_major,
} = require("../controllers/major.controller");
const {
  login,
  refresh,
  logout,
  verifytoken,
  verifyAdmin,
  verifyAdminOrEmployee,
} = require("../middlewares/auth");
const router = express.Router();

router.post("/new-major", verifytoken, verifyAdminOrEmployee, new_major);
router.get("/", verifytoken, verifyAdminOrEmployee, get_all_majors);
router.get("/:id", verifytoken, verifyAdminOrEmployee, get_major);
router.patch("/:id", verifytoken, verifyAdminOrEmployee, update_major);
router.delete("/:id", verifytoken, verifyAdminOrEmployee, delete_major);

// Keep the original endpoint available for existing clients.

module.exports = router;
