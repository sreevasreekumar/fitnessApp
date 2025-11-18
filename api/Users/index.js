import express from "express";
import subscriptions from "./Subscription/index.js";

const router = express.Router();
router.use("/subscriptions", subscriptions);

export default router;
