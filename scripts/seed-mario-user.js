require("dotenv").config();

const bcrypt = require("bcrypt");
const sequelize = require("../util/db");
const { User } = require("../models");

const SEED_USER = {
  name: "mario gerges",
  email: "mario85.girges@gmail.com",
  national_id: "30510112101295",
  phonenumber: "01285948011",
  birth_day: 11,
  birth_month: 10,
  birth_year: 2005,
  gender: "male",
  role: "admin",
};

async function seedMarioUser() {
  const password = process.env.SEED_USER_PASSWORD;
  if (!password) {
    throw new Error("Set SEED_USER_PASSWORD before running the user seed.");
  }

  const existingUser = await User.findOne({
    where: { email: SEED_USER.email },
  });
  if (existingUser) {
    return { created: false, user: existingUser };
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  const user = await User.create({
    ...SEED_USER,
    password: hashedPassword,
  });

  return { created: true, user };
}

if (require.main === module) {
  seedMarioUser()
    .then(({ created, user }) => {
      console.log(
        created
          ? `Seeded user ${user.email} (id ${user.id}).`
          : `User ${user.email} already exists; no changes made.`,
      );
    })
    .catch((error) => {
      console.error("Unable to seed user:", error.message);
      process.exitCode = 1;
    })
    .finally(() => sequelize.close());
}

module.exports = { seedMarioUser };
