import express from "express";
import authRoute from "../api/Auth/index.js";
import userRoute from "../api/Users/index.js";
import auth from "../middleware/auth.js";

const router = express.Router();
router.use("/user", auth, userRoute);
router.use("/auth", authRoute);

export default router;
