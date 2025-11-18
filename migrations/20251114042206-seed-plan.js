import mongoose from "mongoose";
import '../config/index.js'
import { stripe } from "../config/stripe-config.js";
import Plan from "../models/plans.js";
import interval from "../helper/enum/interval.js";



export const up = async () => {

  await mongoose.connect(process.env.MONGO_URI);

  const plans = [
    {
      name: "Basic Plan",
      description: "Basic access with limited features",
      amount: 200, 
      currency: "usd",
      interval: interval.MONTH,
    },
    {
      name: "Pro Plan",
      description: "Advanced access for basic users",
      amount: 700, 
      currency: "usd",
      interval: interval.MONTH,
    },
        {
      name: "Premium Plan",
      description: "Full access with premium features",
      amount: 1000, 
      currency: "usd",
      interval: interval.MONTH,
    },
  ];

  for (const plan of plans) {
    const product = await stripe.products.create({
      name: plan.name,
      description: plan.description,
    });

    const price = await stripe.prices.create({
      unit_amount: plan.amount,
      currency: plan.currency,
      recurring: { interval: plan.interval },
      product: product.id,
    });

    await Plan.create({
      name: plan.name,
      description: plan.description,
      amount: price.unit_amount/100,
      currency: price.currency,
      interval: price.recurring.interval,
      stripeProductId: product.id,
      stripePriceId: price.id,
      isActive: true,
    });

    console.log(`Created plan: ${plan.name}`);
  }

  await mongoose.disconnect();
  console.log("Plans migration completed.");
};

export const down = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Plan.deleteMany({ name: { $in: ["Basic Plan", "Pro Plan","Premium Plan"] } });
  await mongoose.disconnect();
  console.log("Plans removed successfully.");
};
 