import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { requireAuth, requireTrustedOrigin } from "../../middleware/auth.js";
import { validateBody } from "../../middleware/validation.js";
import { createJourneysController } from "./controller.js";
import { journeyInputSchema, journeySearchSchema } from "./schemas.js";

function validateSearchQuery(request, response, next) {
  const parsed = journeySearchSchema.safeParse(request.query);
  if (!parsed.success) {
    return response.status(400).json({
      error: "Enter a pickup and destination to search journeys.",
      details: parsed.error.issues.map(({ path, message }) => ({
        field: path.join("."),
        message,
      })),
    });
  }
  request.validatedQuery = parsed.data;
  return next();
}

export function createJourneysRouter({ clientOrigin, routingBaseUrl }) {
  const router = Router();
  const controller = createJourneysController({ routingBaseUrl });
  const driverOnly = (request, response, next) => {
    if (request.user.role !== "driver") {
      return response.status(403).json({ error: "Driver account required." });
    }
    return next();
  };
  const authenticateDriver = [requireAuth, driverOnly];
  const guard = requireTrustedOrigin(clientOrigin);
  const searchLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { error: "Too many searches. Please try again later." },
  });

  router.get("/mine", ...authenticateDriver, controller.listMine);
  router.get(
    "/search",
    searchLimiter,
    requireAuth,
    (request, response, next) => {
      if (request.user.role !== "passenger") {
        return response.status(403).json({ error: "Passenger account required." });
      }
      return next();
    },
    validateSearchQuery,
    controller.search,
  );
  router.post(
    "/",
    guard,
    ...authenticateDriver,
    validateBody(journeyInputSchema),
    controller.create,
  );
  router.get("/:id", ...authenticateDriver, controller.getMine);
  router.put(
    "/:id",
    guard,
    ...authenticateDriver,
    validateBody(journeyInputSchema),
    controller.update,
  );
  router.delete("/:id", guard, ...authenticateDriver, controller.remove);

  return router;
}
