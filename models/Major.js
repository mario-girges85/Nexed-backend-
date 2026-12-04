const sequelize = require("../util/db");
const { DataTypes } = require("sequelize");

const Major = sequelize.define("Major", {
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
  type: {
    type: DataTypes.ENUM("mainstream", "credit"),
    allowNull: false,
  },
  describtion: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
});

module.exports = Major;
