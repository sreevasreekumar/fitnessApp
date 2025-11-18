import { stripe } from "../../../config/stripe-config.js";
import Users from "../../../models/users.js";
import Plans from "../../../models/plans.js";
import BadRequest from "../../../helper/exception/badRequest.js";
import Subscriptions from "../../../models/subscriptions.js";
import status from "../../../helper/enum/status.js";
import interval from "../../../helper/enum/interval.js";

async function getPlans() {
  try {
    const plans = await Plans.find({ isActive: true });

    if (!plans || plans.length === 0) {
      throw new BadRequest("No active plans found", "NO_ACTIVE_PLAN");
    }

    return {
      message: "Plans fetched successfully",
      plans,
    };
  } catch (error) {
    console.error("Error fetching plans:", error);
    throw error;
  }
}

async function createCheckoutSession({ userId, planId }) {

  try {
    const user = await Users.findById(userId);
    console.log(user, "USER");

    const plan = await Plans.findById(planId);
    console.log(plan, "PLAN");

    if (!user || !plan) {
      throw new BadRequest("User or plan not found", "USER_OR_PLAN_NOT_FOUND");
    }

    const existingActiveSub = await Subscriptions.findOne({
      userId: user._id,
      status: { $in: [status.ACTIVE, status.TRAILING] },
    });

    if (existingActiveSub) {
      throw new BadRequest(
        "User already has an active subscription",
        "ALREADY_SUBSCRIBED"
      );
    }

    const existingIncomplete = await Subscriptions.findOne({
      userId: user._id,
      planId: plan._id,
      status: status.INCOMPLETE,
    });
    console.log(existingIncomplete, "INCOMPLETE");

    if (!user.stripeCustomerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        name: user.name,
      });

      user.stripeCustomerId = customer.id;
      await user.save();
    }

    if (existingIncomplete) {
      try {
        const session = await stripe.checkout.sessions.retrieve(
          existingIncomplete.checkOutSessionId
        );
        if (session?.status === "open") {
          return {
            url: session.url,
            message: "Existing checkout session reused",
          };
        } else {
          await Subscriptions.findByIdAndUpdate(existingIncomplete._id, {
            status: status.EXPIRED,
            expiredAt: new Date(),
          });
        }
      } catch (error) {
        throw error;
      }
    }

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer: user.stripeCustomerId,
      line_items: [
        {
          price: plan.stripePriceId,
          quantity: 1,
        },
      ],

      success_url: `${process.env.FRONTEND_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL}/cancel`,
    });

    await Subscriptions.create({
      userId: user._id,
      planId: plan._id,
      stripeSubscriptionId: "",
      checkOutSessionId: session.id,
      status: status.INCOMPLETE,
    });
    console.log("Frontend URL:", process.env.FRONTEND_URL);

    return {
      message: "Checkout seeion created successfully",
      url: session.url,
    };
  } catch (error) {
    throw error;
  }
}

async function handleWebhookEvent({ sig, rawBody }) {
  const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;
  try {
    let event;

    const safeDate = (unixTime) =>
      typeof unixTime === "number" && !isNaN(unixTime)
        ? new Date(unixTime * 1000)
        : null;

    try {
      event = stripe.webhooks.constructEvent(rawBody, sig, endpointSecret);
    } catch (error) {
      console.error("Webhook signature verification failed:", error);
      throw new BadRequest("Invalid Stripe signature", "INVALID_SIGNATURE");
    }

    switch (event.type) {
      case "checkout.session.completed": {
        try {
          const session = event.data.object;
          console.log(session, "SESSION");

          const stripeSubId = session.subscription;
          const customerId = session.customer;
          const user = await Users.findOne({ stripeCustomerId: customerId });
          if (!user) break;
          const stripeSub = await stripe.subscriptions.retrieve(stripeSubId, {
            expand: ["latest_invoice", "items.data.price.product"],
          });

          const stripePriceId = stripeSub.items.data[0].price.id;
          const plan = await Plans.findOne({ stripePriceId });
          if (!plan) break;

          const currentPeriodStart =
            stripeSub.current_period_start ?? stripeSub.start_date;
          const currentPeriodEnd =
            stripeSub.current_period_end ??
            (stripeSub.start_date && stripeSub.plan?.interval === interval.MONTH
              ? stripeSub.start_date + 30 * 24 * 60 * 60
              : null);

          await Subscriptions.findOneAndUpdate(
            { checkOutSessionId: session.id },
            {
              stripeSubscriptionId: stripeSub.id,
              status: stripeSub.status,
              currentPeriodStart: safeDate(currentPeriodStart),
              currentPeriodEnd: safeDate(currentPeriodEnd),
            },
            { new: true }
          );
        } catch (error) {
          throw error;
        }
        break;
      }

      case "customer.subscription.created":
      case "customer.subscription.updated": {
        try {
          const sub = event.data.object;

          const currentPeriodStart = sub.current_period_start ?? sub.start_date;
          const currentPeriodEnd =
            sub.current_period_end ??
            (sub.start_date && sub.plan?.interval === interval.MONTH
              ? sub.start_date + 30 * 24 * 60 * 60
              : null);

          await Subscriptions.findOneAndUpdate(
            { stripeSubscriptionId: sub.id },
            {
              status: sub.status,
              currentPeriodStart: safeDate(currentPeriodStart),
              currentPeriodEnd: safeDate(currentPeriodEnd),
              ...(sub.status === status.CANCELLED ||
              sub.status === status.UNPAID
                ? { expiredAt: new Date() }
                : {}),
            },
            { new: true }
          );
        } catch (error) {
          throw error;
        }
        break;
      }
      case "customer.subscription.deleted": {
        try {
          console.log("HI");

          const subscriptionObj = event.data.object;
          console.log(subscriptionObj, "SUBOBJ");

          await Subscriptions.findOneAndUpdate(
            {
              stripeSubscriptionId: subscriptionObj.id,
            },
            { status: status.CANCELLED, expiredAt: new Date() },
            { new: true }
          );
        } catch (error) {
          throw error;
        }
        break;
      }

      default:
        console.log(`Unhandled Stripe event: ${event.type}`);
    }
    return { message: `Webhook event ${event.type} processed successfully` };
  } catch (error) {
    throw error;
  }
}

async function getUserSubscription(userId) {
  try {
    const subscription = await Subscriptions.findOne({
      userId,
      status: { $in: [status.ACTIVE, status.TRAILING] },
    });
    if (!subscription) {
      return { message: "No active subscription" };
    }
    return { subscription, message: "Subscriptions fetched successfully" };
  } catch (error) {
    console.error("Error fetching plans:", error);
    throw error;
  }
}

async function cancelUserSubscription(userId) {
  try {
    const user = await Users.findById(userId);
    if (!user) throw new BadRequest("No users found", "NO_USERS_FOUND");
    const subscription = await Subscriptions.findOne({
      userId,
      status: { $in: [status.ACTIVE, status.TRAILING] },
    });
    if (!subscription)
      throw new BadRequest("No active subscription", "NO_ACTIVE_SUBSCRIPTION");
    await stripe.subscriptions.cancel(subscription.stripeSubscriptionId);
    return {
      message: "Subscription cancelled successfully",
      subscription,
    };
  } catch (error) {
    throw error;
  }
}

export default {
  getPlans,
  createCheckoutSession,
  handleWebhookEvent,
  getUserSubscription,
  cancelUserSubscription,
};
