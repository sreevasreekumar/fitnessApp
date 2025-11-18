import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";
import interval from "../helper/enum/interval.js";

const planSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      default: uuidv4,
    },
    name: {
      type: String,
      required: true,
    },
    description: {
      type: String,
    },
    amount: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      default: "usd",
    },
    interval: {
      type: String,
      enum: Object.values(interval),
      required: true,
      default: interval.MONTH,
    },
    stripeProductId: {
      type: String,
      required: true,
    },
    stripePriceId: {
      type: String,
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

const Plans = mongoose.model("Plan", planSchema);
export default Plans;
