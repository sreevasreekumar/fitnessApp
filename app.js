import express from "express";
import apiRouter from "./routes/routes.js";
import "./config/index.js";
import "./models/index.js";
import swaggerUi from "swagger-ui-express";
import swaggerSpec from './config/swagger-config.js';
import cors from "cors";
import errorHandler from "./middleware/errorHandler.js";
import swaggerAuth from "./middleware/swaggerAuth.js";
import controller from "./api/Users/Subscription/controller.js";

const app = express();

app.use(
  "/api/webhook",
  express.raw({ type: "application/json" }),
  controller.handleWebhook
);

app.use(express.json({ limit: "300mb" }));
app.use(express.urlencoded({ limit: "300mb", extended: true }));
app.use("/", express.static("public"));

app.use(
  "/api-docs",
  swaggerAuth,
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    swaggerOptions: { persistAuthorization: true },
  })
);

app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  })
);

app.use("/api", apiRouter);

app.use(errorHandler);

export default app;
