import { mongoose } from "mongoose";
import { v4 as uuidv4 } from "uuid";
import roleId from "../helper/enum/roleId.js";
import bcrypt from "bcryptjs";

const UserSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      default: uuidv4,
    },
    name: {
      type: String,
      required: false,
    },
    email: {
      type: String,
      unique: true,
      required: true,
    },
    password: {
      type: String,
      required: true,
    },
    roleId: {
      type: String,
      required: true,
      enum: Object.values(roleId),
    },
    stripeCustomerId: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);
UserSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();

  try {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(this.password, salt);
    this.password = hashedPassword;
    return next();
  } catch (error) {
    return next(error);
  }
});

const Users = mongoose.model("Users", UserSchema);
export default Users;
