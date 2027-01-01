import cors from "cors";
import cookieParser from "cookie-parser";
import express from "express";
import helmet from "helmet";
import mongoose from "mongoose";
import { errorHandler, notFoundHandler } from "./middleware/errors.js";
import { createAuthRouter } from "./modules/auth/routes.js";
import { createJourneysRouter } from "./modules/journeys/routes.js";
import { createBookingsRouter } from "./modules/bookings/routes.js";
import { createUsersRouter } from "./modules/users/routes.js";
import { createLocationRouter } from "./modules/location/routes.js";

export function createApp({
  clientOrigin = "http://localhost:5173",
  jwtSecret,
  cookieSecure = false,
  routingBaseUrl,
} = {}) {
  const app = express();

  app.locals.jwtSecret = jwtSecret;
  app.use(helmet());
  app.use(cors({ origin: clientOrigin, credentials: true }));
  app.use(cookieParser());
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_request, response) => {
    response.status(200).json({
      status: "ok",
      service: "Return Journey API",
      database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    });
  });

  app.use(
    "/api/auth",
    createAuthRouter({ clientOrigin, jwtSecret, cookieSecure }),
  );
  app.use("/api/users", createUsersRouter({ clientOrigin }));
  app.use(
    "/api/journeys",
    createJourneysRouter({ clientOrigin, routingBaseUrl }),
  );
  app.use("/api/bookings", createBookingsRouter({ clientOrigin }));
  app.use("/api/location", createLocationRouter({ clientOrigin }));
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
