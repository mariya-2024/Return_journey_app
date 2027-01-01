import { Router } from "express";
import { requireAuth, requireTrustedOrigin } from "../../middleware/auth.js";
import { validateBody } from "../../middleware/validation.js";
import { createLocationController } from "./controller.js";
import { locationSnapshotSchema } from "./schemas.js";

export function createLocationRouter({ clientOrigin }) {
  const router = Router();
  const controller = createLocationController();
  const originGuard = requireTrustedOrigin(clientOrigin);

  router.get("/journeys/:journeyId", requireAuth, controller.get);
  router.patch(
    "/journeys/:journeyId",
    originGuard,
    requireAuth,
    (request, response, next) => {
      if (request.user.role !== "driver") {
        return response.status(403).json({ error: "Driver account required." });
      }
      return next();
    },
    validateBody(locationSnapshotSchema),
    controller.share,
  );

  return router;
}
