const { User } = require("../models");

module.exports.get_all_doctors = async (req, res) => {
  try {
    const doctors = await User.findAll({
      where: { role: "staff" },
      attributes: { exclude: ["password"] },
      order: [["id", "ASC"]],
    });

    return res.status(200).json({
      message: "Doctors fetched successfully",
      doctorData: doctors,
    });
  } catch (error) {
    return res.status(500).json({ message: "Internal server error" });
  }
};
