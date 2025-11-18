import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Users from "../../models/users.js";
import BadRequest from "../../helper/exception/badRequest.js";

async function findUserById(id) {
  try {
    const user = await Users.findById(id);
    return user;
  } catch (error) {
    throw error;
  }
}

async function login({ email, password }) {
  try {
    const user = await Users.findOne({ email });
    console.log(user);

    if (!user) {
      throw new BadRequest(
        "Email or password is incorrect",
        "EMAIL_OR_PASSWORD_INCORRECT"
      );
    }

    const isMatch = await bcrypt.compare(password, user.password);
    console.log(isMatch);

    if (!isMatch) {
      throw new BadRequest(
        "Email or password is incorrect",
        "INCORRECT_EMAIL_OR_PASSWORD"
      );
    }

    const token = jwt.sign(
      { id: user._id, roleId: user.roleId },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_ACCESS_EXPIRY, audience: "loginAccess" }
    );

    return {
      message: "Login Successful",
      accessToken: token,
      user: {
        id: user._id,
        email: user.email,
        roleId: user.roleId,
      },
    };
  } catch (error) {
    throw error;
  }
}

export default {
  findUserById,
  login,
};
