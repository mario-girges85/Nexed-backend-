const User = require("./User");
const Course = require("./Course");
const Major = require("./Major");

// Register every model association here before synchronizing the Sequelize instance.

// Students and courses have a many-to-many relationship through Enrollments.
// Keep both foreign-key names explicit so the junction table is consistent
// regardless of which side of the association is used in a query.
User.belongsToMany(Course, {
  through: "Enrollments",
  foreignKey: "studentId",
  otherKey: "courseId",
});
Course.belongsToMany(User, {
  through: "Enrollments",
  foreignKey: "courseId",
  otherKey: "studentId",
});

// A major can contain many students; each student belongs to one major.
Major.hasMany(User, { foreignKey: "majorId", as: "users" });
User.belongsTo(Major, { foreignKey: "majorId", as: "major" });

// A major can offer many courses; each course belongs to one major.
Major.hasMany(Course, { foreignKey: "majorId", as: "courses" });
Course.belongsTo(Major, { foreignKey: "majorId", as: "major" });

// A course can require several other courses before enrollment.
Course.belongsToMany(Course, {
  through: "CoursePrerequisites",
  as: "prerequisites",
  foreignKey: "courseId",
  otherKey: "prerequisiteId",
});
Course.belongsToMany(Course, {
  through: "CoursePrerequisites",
  as: "requiredFor",
  foreignKey: "prerequisiteId",
  otherKey: "courseId",
});

// course and doctor relation
Course.belongsTo(User, {
  as: "doctor",
  foreignKey: "doctorId",
});

User.hasMany(Course, {
  as: "doctorCourses",
  foreignKey: "doctorId",
});
module.exports = { User, Course, Major };
