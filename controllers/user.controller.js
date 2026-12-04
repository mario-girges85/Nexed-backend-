const bcrypt = require("bcrypt");
const { User, Course, Major } = require("../models");
const jwt = require("jsonwebtoken");
const { single_user_signup_validator } = require("../validation/validation");

async function create_user(userData) {
  const validation = await single_user_signup_validator(userData);
  if (!validation.success) {
    return validation;
  }

  const hashedPassword = await bcrypt.hash(String(userData.password), 10);
  const user = await User.create({
    ...validation.userData,
    password: hashedPassword,
  });

  return { success: true, user };
}

module.exports.create_user = create_user;

module.exports.single_signup = async (req, res) => {
  const result = await create_user(req.body);
  if (!result.success) {
    return res.status(400).json({ message: result.message });
  }

  const userData = result.user.toJSON();
  delete userData.password;

  res.status(201).json({ message: "User registered successfully", userData });
};

module.exports.get_all_users = async (req, res) => {
  const page = Number(req.query.page ?? 1);
  const limit = Number(req.query.limit ?? 10);
  const sortBy = req.query.sortBy ?? "id";
  const sortOrder = String(req.query.sortOrder ?? "asc").toUpperCase();
  const sortableFields = [
    "id",
    "name",
    "email",
    "national_id",
    "phonenumber",
    "birth_day",
    "birth_month",
    "birth_year",
    "address",
    "gender",
    "role",
  ];

  if (
    !Number.isInteger(page) ||
    page < 1 ||
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > 100 ||
    typeof sortBy !== "string" ||
    !sortableFields.includes(sortBy) ||
    !["ASC", "DESC"].includes(sortOrder)
  ) {
    return res.status(400).json({
      message:
        "Invalid pagination or sorting parameters. sortBy must be a supported user field and sortOrder must be asc or desc.",
    });
  }

  const { count: totalUsers, rows: users } = await User.findAndCountAll({
    limit,
    offset: (page - 1) * limit,
    order: [
      [sortBy, sortOrder],
      ["id", "ASC"],
    ],
  });
  const userData = users.map((user) => user.toJSON());
  res.status(200).json({
    message: "Users fetched successfully",
    userData,
    pagination: {
      page,
      limit,
      totalUsers,
      totalPages: Math.ceil(totalUsers / limit),
      sortBy,
      sortOrder: sortOrder.toLowerCase(),
    },
  });
};

module.exports.me = async (req, res) => {
  try {
    const user = await User.findByPk(req.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const userData = user.toJSON();
    delete userData.password;

    return res
      .status(200)
      .json({ message: "User fetched successfully", userData });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};
