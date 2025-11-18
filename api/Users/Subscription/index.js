import express from "express";
import controller from "./controller.js";

const router = express.Router();

/**
 * @swagger
 * /api/user/subscriptions/getPlans:
 *   get:
 *     summary: Get all active subscription plans
 *     description: Returns a list of all active subscription plans available for the user.
 *     tags:
 *       - User/Subscriptions
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully fetched plans
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Plans fetched successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     plans:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           _id:
 *                             type: string
 *                             example: "64f8c2d8e4b0d1b234567890"
 *                           name:
 *                             type: string
 *                             example: "Premium Plan"
 *                           description:
 *                             type: string
 *                             example: "Access to all features"
 *                           amount:
 *                             type: integer
 *                             example: 5000
 *                           interval:
 *                             type: string
 *                             example: "month"
 *       400:
 *         description: Failed to fetch plans
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "No active plans found"
 *                 errorCode:
 *                   type: string
 *                   example: "NO_ACTIVE_PLAN"
 */

router.get("/getPlans", controller.getPlans);
/**
 * @swagger
 * /api/user/subscriptions/getUserSubscription:
 *   get:
 *     summary: Get subscription of the authenticated user
 *     description: Returns the active subscription details for the logged-in user based on JWT token.
 *     tags:
 *       - User/Subscriptions
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully fetched subscription
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Subscriptions fetched successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     subscription:
 *                       type: object
 *                       properties:
 *                         _id:
 *                           type: string
 *                           example: "64f8c2d8e4b0d1b234567891"
 *                         userId:
 *                           type: string
 *                           example: "b2eb0b50-405b-44b2-a3a8-b040d9dc876c"
 *                         planId:
 *                           type: string
 *                           example: "64f8c2d8e4b0d1b234567890"
 *                         status:
 *                           type: string
 *                           example: "active"
 *                         currentPeriodStart:
 *                           type: string
 *                           format: date-time
 *                           example: "2025-11-01T00:00:00.000Z"
 *                         currentPeriodEnd:
 *                           type: string
 *                           format: date-time
 *                           example: "2025-11-30T23:59:59.000Z"
 *       400:
 *         description: Failed to fetch subscription or user not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "No active subscription"
 *                 errorCode:
 *                   type: string
 *                   example: "NO_ACTIVE_SUBSCRIPTION"
*/

router.get("/getUserSubscription", controller.getUserSubscription);

/**
 * @swagger
 * /api/user/subscriptions/create-customer-checkout:
 *   post:
 *     summary: Create a Stripe checkout session for subscription
 *     description: Creates a Stripe checkout session for a user to subscribe to a plan.
 *     tags:
 *       - User/Subscriptions
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               planId:
 *                 type: string
 *                 description: ID of the plan the user wants to subscribe to
 *                 example: "64f8c2d8e4b0d1b234567890"
 *     responses:
 *       200:
 *         description: Successfully created checkout session
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Checkout session created successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     url:
 *                       type: string
 *                       description: Stripe checkout session URL
 *                       example: "https://checkout.stripe.com/pay/cs_test_12345"
 *       400:
 *         description: Failed to create checkout session or user/plan not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "User already has an active subscription"
 *                 errorCode:
 *                   type: string
 *                   example: "ALREADY_SUBSCRIBED"
 */


router.post("/create-customer-checkout", controller.createStripeCustomer);


/**
 * @swagger
 * /api/user/subscriptions/cancel:
 *   post:
 *     summary: Cancel subscription of the authenticated user
 *     description: Cancels the currently active subscription of the logged-in user based on JWT token.
 *     tags:
 *       - User/Subscriptions
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Subscription cancelled successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Subscription cancelled successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     subscription:
 *                       type: object
 *                       properties:
 *                         _id:
 *                           type: string
 *                           example: "64f8c2d8e4b0d1b234567891"
 *                         userId:
 *                           type: string
 *                           example: "b2eb0b50-405b-44b2-a3a8-b040d9dc876c"
 *                         planId:
 *                           type: string
 *                           example: "64f8c2d8e4b0d1b234567890"
 *                         status:
 *                           type: string
 *                           example: "cancelled"
 *       400:
 *         description: No active subscription or error occurred
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "No active subscription"
 *                 errorCode:
 *                   type: string
 *                   example: "NO_ACTIVE_SUBSCRIPTION"
 */

router.post("/cancel", controller.cancelUserSubscription);

export default router;
