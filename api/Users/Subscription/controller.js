import { failedResponse, goodResponse } from "../../../helper/response.js";
import service from "./service.js";

async function getPlans(req, res) {
  try {
    const result = await service.getPlans();
    return res.json(goodResponse(result, result.message));
  } catch (error) {
    const message = error.message;
    const statusCode = error.statusCode || 400;
    const errorName = error.code;
    return res.json(failedResponse(message, statusCode, errorName));
  }
}
async function createStripeCustomer(req, res) {

  try {
    const userId = req.user.id;
    const { planId } = req.body;
    console.log(userId, "USERR");
    const data = await service.createCheckoutSession({ userId, planId });
    return res.json(goodResponse(data, data.message));
  } catch (error) {
    console.error("Error creating checkout session:", error);
    const message = error.message;
    const statusCode = error.statusCode || 400;
    const errorName = error.code;
    return res.json(failedResponse(message, statusCode, errorName));
  }
}

async function handleWebhook(req, res) {
  try {
    const sig = req.headers["stripe-signature"];
    const rawBody = req.body;

    const data = await service.handleWebhookEvent({ sig, rawBody });

    res.json(goodResponse(data, data.message));
  } catch (error) {
    console.error("Error creating checkout session:", error);

    const message = error.message;
    const statusCode = error.statusCode || 400;
    const errorName = error.code;
    res.json(failedResponse(message, statusCode, errorName));
  }
}

async function getUserSubscription(req, res) {
  try {
    const userId = req.user?.id;
    console.log(userId, "USERID");

    const { subscription, message } = await service.getUserSubscription(userId);
    res.json(goodResponse({ subscription }, message));
  } catch (error) {
    const message = error.message;
    const statusCode = error.statusCode || 400;
    const errorName = error.code;
    res.json(failedResponse(message, statusCode, errorName));
  }
}

async function cancelUserSubscription(req, res) {
  try {
    const userId = req.user.id;
    const data = await service.cancelUserSubscription(userId);
    return res.json(goodResponse(data, data.message));
  } catch (error) {
    const message = error.message;
    const statusCode = error.statusCode || 400;
    const errorName = error.code;
    res.json(failedResponse(message, statusCode, errorName));
  }
}
export default {
  getPlans,
  createStripeCustomer,
  handleWebhook,
  getUserSubscription,
  cancelUserSubscription,
};
