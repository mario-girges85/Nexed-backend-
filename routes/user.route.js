const express = require("express");
// const multer = require("multer");
const router = express.Router();
const {
  login,
  refresh,
  logout,
  verifytoken,
  verifyAdmin,
  verifyAdminOrEmployee,
} = require("../middlewares/auth");
const {
  single_signup,
  get_all_users,
  me,
} = require("../controllers/user.controller");

router.post("/signup", verifytoken, verifyAdminOrEmployee, single_signup);
router.get("/all-users", verifytoken, verifyAdminOrEmployee, get_all_users);
router.post("/login", login);
router.post("/refresh", refresh);
router.post("/logout", logout);
router.get("/me", verifytoken, me);
module.exports = router;
