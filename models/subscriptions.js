import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";
import status from "../helper/enum/status.js";

const subscriptionSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      default: uuidv4,
    },
    userId: {
      type: String,
      ref: "Users",
      required: true,
    },
    planId: {
      type: String,
      ref: "Plan",
      required: true,
    },
    stripeSubscriptionId: {
      type: String,
      required: false,
    },
    checkOutSessionId: {
      type: String,
    },
    status: {
      type: String,
      enum: Object.values(status),
      default: status.INCOMPLETE,
    },
    expiredAt: {
      type: Date,
    },
    currentPeriodStart: { type: Date },
    currentPeriodEnd: { type: Date },
  },
  { timestamps: true }
);

const Subscriptions = mongoose.model("Subscription", subscriptionSchema);
export default Subscriptions;
