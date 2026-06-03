import cors from "cors";
import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import morgan from "morgan";
import swaggerUi from "swagger-ui-express";
import { env } from "./config/env.js";
import { adminRouter } from "./routes/adminRoutes.js";
import { authRouter } from "./routes/authRoutes.js";
import { expenseRouter } from "./routes/taskRoutes.js";
import { budgetRouter } from "./routes/budgetRoutes.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";
import { swaggerSpec } from "./docs/swagger.js";

export const app = express();

if (env.trustProxy) {
  app.set("trust proxy", 1);
}

app.use(helmet());
// Allow the configured frontend origin in production, but be permissive during
// local development so tools like Vite (served from different hosts) can work
// without CORS errors. This keeps production behavior strict while easing
// local development.
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || env.nodeEnv !== "production" || env.allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true
  })
);
app.use(express.json({ limit: "20kb" }));
app.use(morgan(env.nodeEnv === "production" ? "combined" : "dev"));
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: true,
    legacyHeaders: false
  })
);

app.get("/health", (_req, res) => {
  res.json({ success: true, message: "API is healthy" });
});

app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/expenses", expenseRouter);
app.use("/api/v1/budget", budgetRouter);
app.use("/api/v1/admin", adminRouter);

app.use(notFound);
app.use(errorHandler);
