import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { requireAuth, requireTrustedOrigin } from "../../middleware/auth.js";
import { validateBody } from "../../middleware/validation.js";
import { bookingDecisionSchema, bookingRequestSchema } from "./schemas.js";
import { createBookingsController } from "./controller.js";

export function createBookingsRouter({ clientOrigin }) {
  const router = Router();
  const controller = createBookingsController();
  const passengerOnly = (request, response, next) => {
    if (request.user.role !== "passenger") {
      return response.status(403).json({ error: "Passenger account required." });
    }
    return next();
  };
  const driverOnly = (request, response, next) => {
    if (request.user.role !== "driver") {
      return response.status(403).json({ error: "Driver account required." });
    }
    return next();
  };
  const requestLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: "draft-7",
    legacyHeaders: false,
  });
  const originGuard = requireTrustedOrigin(clientOrigin);

  router.get("/mine", requireAuth, controller.listMine);
  router.post(
    "/",
    originGuard,
    requireAuth,
    passengerOnly,
    requestLimiter,
    validateBody(bookingRequestSchema),
    controller.requestSeat,
  );
  router.patch(
    "/:id/status",
    originGuard,
    requireAuth,
    driverOnly,
    validateBody(bookingDecisionSchema),
    controller.decide,
  );

  return router;
}
