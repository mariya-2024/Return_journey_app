import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { requireAuth, requireTrustedOrigin } from "../../middleware/auth.js";
import { validateBody } from "../../middleware/validation.js";
import { loginSchema, registerSchema } from "./schemas.js";
import { createAuthController } from "./controller.js";

export function createAuthRouter({ clientOrigin, jwtSecret, cookieSecure }) {
  const router = Router();
  const controller = createAuthController({ jwtSecret, cookieSecure });
  const originGuard = requireTrustedOrigin(clientOrigin);
  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { error: "Too many sign-in attempts. Try again later." },
  });

  router.post(
    "/register",
    originGuard,
    authLimiter,
    validateBody(registerSchema),
    controller.register,
  );
  router.post(
    "/login",
    originGuard,
    authLimiter,
    validateBody(loginSchema),
    controller.login,
  );
  router.post("/logout", originGuard, controller.logout);
  router.get("/me", requireAuth, controller.currentUser);

  return router;
}
