const { Major } = require("../models");

const validTypes = ["mainstream", "credit"];

function validId(value) {
  return /^\d+$/.test(value) && Number(value) > 0;
}

function sendError(res, error) {
  if (error.name === "SequelizeValidationError") {
    return res.status(400).json({
      message: error.errors.map((item) => item.message).join(", "),
    });
  }

  return res.status(500).json({ message: "Internal server error" });
}

module.exports.new_major = async (req, res) => {
  const { name, type, describtion } = req.body ?? {};

  if (typeof name !== "string" || !name.trim()) {
    return res.status(400).json({ message: "name is required" });
  }
  if (!validTypes.includes(type)) {
    return res.status(400).json({
      message: 'type must be either "mainstream" or "credit"',
    });
  }
  if (describtion != null && typeof describtion !== "string") {
    return res
      .status(400)
      .json({ message: "describtion must be a string or null" });
  }

  try {
    const major = await Major.create({
      name: name.trim(),
      type,
      describtion: describtion ?? null,
    });
    return res.status(201).json({
      message: "Major created successfully",
      majorData: major,
    });
  } catch (error) {
    return sendError(res, error);
  }
};

module.exports.get_all_majors = async (_req, res) => {
  try {
    const majors = await Major.findAll({ order: [["id", "ASC"]] });
    return res.status(200).json({
      message: "Majors fetched successfully",
      majorData: majors,
    });
  } catch (error) {
    return sendError(res, error);
  }
};

module.exports.get_major = async (req, res) => {
  if (!validId(req.params.id)) {
    return res.status(400).json({ message: "id must be a positive integer" });
  }

  try {
    const major = await Major.findByPk(req.params.id);
    if (!major) return res.status(404).json({ message: "Major not found" });
    return res.status(200).json({
      message: "Major fetched successfully",
      majorData: major,
    });
  } catch (error) {
    return sendError(res, error);
  }
};

module.exports.update_major = async (req, res) => {
  if (!validId(req.params.id)) {
    return res.status(400).json({ message: "id must be a positive integer" });
  }

  const updates = req.body;
  const allowedFields = ["name", "type", "describtion"];
  if (!updates || typeof updates !== "object" || Array.isArray(updates)) {
    return res.status(400).json({ message: "Request body must be an object" });
  }
  const fields = Object.keys(updates);
  if (
    !fields.length ||
    fields.some((field) => !allowedFields.includes(field))
  ) {
    return res
      .status(400)
      .json({ message: "Provide valid major fields to update" });
  }
  if (
    "name" in updates &&
    (typeof updates.name !== "string" || !updates.name.trim())
  ) {
    return res.status(400).json({ message: "name must be a non-empty string" });
  }
  if ("type" in updates && !validTypes.includes(updates.type)) {
    return res
      .status(400)
      .json({ message: 'type must be either "mainstream" or "credit"' });
  }
  if (
    "describtion" in updates &&
    updates.describtion != null &&
    typeof updates.describtion !== "string"
  ) {
    return res
      .status(400)
      .json({ message: "describtion must be a string or null" });
  }

  try {
    const major = await Major.findByPk(req.params.id);
    if (!major) return res.status(404).json({ message: "Major not found" });
    const changes = { ...updates };
    if ("name" in changes) changes.name = changes.name.trim();
    await major.update(changes);
    return res.status(200).json({
      message: "Major updated successfully",
      majorData: major,
    });
  } catch (error) {
    return sendError(res, error);
  }
};

module.exports.delete_major = async (req, res) => {
  if (!validId(req.params.id)) {
    return res.status(400).json({ message: "id must be a positive integer" });
  }

  try {
    const major = await Major.findByPk(req.params.id);
    if (!major) return res.status(404).json({ message: "Major not found" });
    await major.destroy();
    return res.status(200).json({ message: "Major deleted successfully" });
  } catch (error) {
    return sendError(res, error);
  }
};
