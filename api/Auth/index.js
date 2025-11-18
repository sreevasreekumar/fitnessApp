import express from "express";

import controller from "./controller.js";
import validators from "./validators.js";
const router = express.Router();

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Login a user
 *     tags:
 *       - Auth
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 required: true
 *                 description: Email address
 *                 example: 'user@example.com'
 *               password:
 *                 type: string
 *                 required: true
 *                 description: Password
 *                 example: 'Admin@123'
 *     responses:
 *        200:
 *          description: User logged in successfully
 *        400:
 *          description: Bad request
 *        500:
 *          description: Internal server error
 */

router.post("/login", validators.login, controller.login);

export default router;
