const sequelize = require("../util/db");
const { DataTypes } = require("sequelize");

const Course = sequelize.define("Course", {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    allowNull: false,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  hours: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  hours_required: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  majorId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  course_code: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  doctorId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: "Users", // use the actual table name
      key: "id",
    },
  },
});

module.exports = Course;
