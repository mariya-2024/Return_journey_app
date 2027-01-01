import { Router } from "express";
import User from "../../models/User.js";
import { requireAuth, requireTrustedOrigin } from "../../middleware/auth.js";
import { validateBody } from "../../middleware/validation.js";
import { profileSchemaForRole } from "../auth/schemas.js";
import { serializeUser } from "../auth/serializeUser.js";

export function createUsersRouter({ clientOrigin }) {
  const router = Router();

  router.put(
    "/me",
    requireTrustedOrigin(clientOrigin),
    requireAuth,
    validateBody((request) => profileSchemaForRole(request.user.role)),
    async (request, response) => {
      const user = await User.findByIdAndUpdate(
        request.user.id,
        { $set: request.validatedBody },
        { new: true, runValidators: true },
      );

      if (!user) {
        return response.status(404).json({ error: "Account not found." });
      }

      return response.status(200).json({ user: serializeUser(user) });
    },
  );

  return router;
}
