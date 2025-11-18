import mongoose from "mongoose";
import "../config/index.js";
import User from "../models/users.js";
import roleId from "../helper/enum/roleId.js";

export const up = async () => {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(process.env.MONGO_URI);
  }

  const users = [
    {
      name: "John",
      email: process.env.JOHN_USER_EMAIL,
      password: process.env.JOHN_USER_PASSWORD,
      roleId: roleId.USER,
    },
    {
      name: "Alice",
      email: process.env.ALICE_USER_EMAIL,
      password: process.env.ALICE_USER_PASSWORD,
      roleId: roleId.USER,
    },
    {
      name: "Bob",
      email: process.env.BOB_USER_EMAIL,
      password: process.env.BOB_USER_PASSWORD,
      roleId: roleId.USER,
    },
  ];

  for (const u of users) {
    const exists = await User.findOne({ email: u.email });
    if (exists) {
      console.log(`User already exists: ${u.email}`);
      continue;
    }

    await User.create(u);
    console.log(`Created user: ${u.email}`);
  }

  await mongoose.disconnect();
  console.log("Users seeding completed.");
};

export const down = async () => {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(process.env.MONGO_URI);
  }

  await User.deleteMany({
    email: {
      $in: [
        process.env.JOHN_USER_EMAIL,
        process.env.ALICE_USER_EMAIL,
        process.env.BOB_USER_EMAIL,
      ],
    },
  });

  console.log("Seeded users removed.");

  await mongoose.disconnect();
};
