const express = require("express");
const {
  new_course,
  get_all_courses,
  get_course,
  update_course,
  delete_course,
} = require("../controllers/course.controller");
const { verifytoken, verifyAdminOrEmployee } = require("../middlewares/auth");

const router = express.Router();

router.post("/new-course", verifytoken, verifyAdminOrEmployee, new_course);
router.get("/", verifytoken, verifyAdminOrEmployee, get_all_courses);
router.get("/:id", verifytoken, verifyAdminOrEmployee, get_course);
router.patch("/:id", verifytoken, verifyAdminOrEmployee, update_course);
router.delete("/:id", verifytoken, verifyAdminOrEmployee, delete_course);

module.exports = router;
