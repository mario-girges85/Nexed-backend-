const { Course, Major, User } = require("../models");

const COURSE_FIELDS = [
  "name",
  "hours",
  "hours_required",
  "majorId",
  "course_code",
  "prerequisiteIds",
  "doctorId",
];
const COURSE_INCLUDES = [
  { model: Major, as: "major" },
  { model: User, as: "doctor", attributes: { exclude: ["password"] } },
  { model: Course, as: "prerequisites", through: { attributes: [] } },
];

function validId(value) {
  return (
    (typeof value === "number" ||
      (typeof value === "string" && /^\d+$/.test(value))) &&
    Number.isSafeInteger(Number(value)) &&
    Number(value) > 0
  );
}

async function validateDoctor(res, doctorId) {
  if (doctorId == null) return true;
  if (!validId(doctorId)) {
    res.status(400).json({ message: "doctorId must be a positive integer" });
    return false;
  }
  const doctor = await User.findByPk(Number(doctorId));
  if (!doctor) {
    res.status(404).json({ message: "Doctor not found" });
    return false;
  }
  if (doctor.role !== "staff") {
    res.status(400).json({ message: "doctorId must reference a staff user" });
    return false;
  }
  return true;
}

function validHours(value) {
  return Number.isInteger(value) && value >= 0;
}

function validPrerequisiteIds(value) {
  return (
    Array.isArray(value) &&
    value.every(validId) &&
    new Set(value.map(Number)).size === value.length
  );
}

function sendError(res, error) {
  if (
    ["SequelizeValidationError", "SequelizeForeignKeyConstraintError"].includes(
      error.name,
    )
  ) {
    return res.status(400).json({ message: error.message });
  }
  return res.status(500).json({ message: "Internal server error" });
}

async function validateRelations(res, majorId, prerequisiteIds, courseId) {
  if (!validId(majorId)) {
    res.status(400).json({ message: "majorId must be a positive integer" });
    return false;
  }
  const major = await Major.findByPk(majorId);
  if (!major) {
    res.status(404).json({ message: "Major not found" });
    return false;
  }

  if (prerequisiteIds !== undefined) {
    if (!validPrerequisiteIds(prerequisiteIds)) {
      res.status(400).json({
        message: "prerequisiteIds must be an array of unique positive integers",
      });
      return false;
    }
    if (courseId && prerequisiteIds.map(Number).includes(Number(courseId))) {
      res
        .status(400)
        .json({ message: "A course cannot be its own prerequisite" });
      return false;
    }
    if (prerequisiteIds.length) {
      const count = await Course.count({
        where: { id: prerequisiteIds.map(Number) },
      });
      if (count !== new Set(prerequisiteIds.map(Number)).size) {
        res
          .status(404)
          .json({ message: "One or more prerequisite courses were not found" });
        return false;
      }
    }
  }
  return true;
}

async function validcoursecode(value) {
  const coursecodeexist = await Course.findOne({
    where: { course_code: value },
  });
  return coursecodeexist;
}
module.exports.new_course = async (req, res) => {
  const {
    name,
    hours,
    hours_required,
    majorId,
    course_code,
    prerequisiteIds = [],
    doctorId,
  } = req.body ?? {};
  if (typeof name !== "string" || !name.trim()) {
    return res.status(400).json({ message: "name is required" });
  }
  if (!validHours(hours))
    return res
      .status(400)
      .json({ message: "hours must be a non-negative integer" });
  if (!validHours(hours_required))
    return res
      .status(400)
      .json({ message: "hours_required must be a non-negative integer" });

  if (await validcoursecode(course_code)) {
    return res.status(400).json({ message: "course code already exist" });
  }
  try {
    if (!(await validateRelations(res, majorId, prerequisiteIds))) return;
    if (!(await validateDoctor(res, doctorId))) return;
    const course = await Course.create({
      name: name.trim(),
      hours,
      hours_required,
      majorId: Number(majorId),
      course_code,
      doctorId: doctorId == null ? null : Number(doctorId),
    });

    if (prerequisiteIds.length)
      await course.setPrerequisites(prerequisiteIds.map(Number));
    const courseData = await Course.findByPk(course.id, {
      include: COURSE_INCLUDES,
    });

    return res
      .status(201)
      .json({ message: "Course created successfully", courseData });
  } catch (error) {
    return sendError(res, error);
  }
};

module.exports.get_all_courses = async (_req, res) => {
  try {
    const courses = await Course.findAll({
      include: COURSE_INCLUDES,
      order: [["id", "ASC"]],
    });
    return res
      .status(200)
      .json({ message: "Courses fetched successfully", courseData: courses });
  } catch (error) {
    return sendError(res, error);
  }
};

module.exports.get_course = async (req, res) => {
  if (!validId(req.params.id))
    return res.status(400).json({ message: "id must be a positive integer" });
  try {
    const course = await Course.findByPk(req.params.id, {
      include: COURSE_INCLUDES,
    });
    if (!course) return res.status(404).json({ message: "Course not found" });
    return res
      .status(200)
      .json({ message: "Course fetched successfully", courseData: course });
  } catch (error) {
    return sendError(res, error);
  }
};

module.exports.update_course = async (req, res) => {
  if (!validId(req.params.id))
    return res.status(400).json({ message: "id must be a positive integer" });
  const updates = req.body;
  if (!updates || typeof updates !== "object" || Array.isArray(updates)) {
    return res.status(400).json({ message: "Request body must be an object" });
  }
  const fields = Object.keys(updates);
  if (
    !fields.length ||
    fields.some((field) => !COURSE_FIELDS.includes(field))
  ) {
    return res
      .status(400)
      .json({ message: "Provide valid course fields to update" });
  }
  if (
    "name" in updates &&
    (typeof updates.name !== "string" || !updates.name.trim())
  ) {
    return res.status(400).json({ message: "name must be a non-empty string" });
  }
  for (const field of ["hours", "hours_required"]) {
    if (field in updates && !validHours(updates[field])) {
      return res
        .status(400)
        .json({ message: `${field} must be a non-negative integer` });
    }
  }

  try {
    const course = await Course.findByPk(req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });
    if (
      !(await validateRelations(
        res,
        updates.majorId ?? course.majorId,
        updates.prerequisiteIds,
        course.id,
      ))
    )
      return;
    if ("doctorId" in updates && !(await validateDoctor(res, updates.doctorId)))
      return;
    const changes = { ...updates };
    delete changes.prerequisiteIds;
    if ("name" in changes) changes.name = changes.name.trim();
    if ("majorId" in changes) changes.majorId = Number(changes.majorId);
    if ("doctorId" in changes && changes.doctorId != null)
      changes.doctorId = Number(changes.doctorId);
    await course.update(changes);
    if ("prerequisiteIds" in updates)
      await course.setPrerequisites(updates.prerequisiteIds.map(Number));
    const courseData = await Course.findByPk(course.id, {
      include: COURSE_INCLUDES,
    });
    return res
      .status(200)
      .json({ message: "Course updated successfully", courseData });
  } catch (error) {
    return sendError(res, error);
  }
};

module.exports.delete_course = async (req, res) => {
  if (!validId(req.params.id))
    return res.status(400).json({ message: "id must be a positive integer" });
  try {
    const course = await Course.findByPk(req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });
    await course.destroy();
    return res.status(200).json({ message: "Course deleted successfully" });
  } catch (error) {
    return sendError(res, error);
  }
};
