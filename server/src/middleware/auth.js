import jwt from "jsonwebtoken";
import { isValidJwtSecret } from "../config/session.js";
import User from "../models/User.js";

const TOKEN_ISSUER = "return-journey-api";
const TOKEN_AUDIENCE = "return-journey-web";

export function createSessionToken(userId, secret) {
  if (!isValidJwtSecret(secret)) {
    throw new Error("JWT_SECRET must be a securely generated 32-byte base64url value.");
  }

  return jwt.sign({}, secret, {
    subject: userId.toString(),
    issuer: TOKEN_ISSUER,
    audience: TOKEN_AUDIENCE,
    expiresIn: "1h",
  });
}

export async function requireAuth(request, response, next) {
  const token = request.cookies?.return_journey_session;

  if (!token) {
    return response.status(401).json({ error: "Authentication required." });
  }

  let payload;
  try {
    payload = jwt.verify(token, request.app.locals.jwtSecret, {
      issuer: TOKEN_ISSUER,
      audience: TOKEN_AUDIENCE,
      algorithms: ["HS256"],
    });
  } catch {
    return response.status(401).json({ error: "Authentication required." });
  }

  const user = await User.findById(payload.sub);

  if (!user) {
    return response.status(401).json({ error: "Authentication required." });
  }

  request.user = user;
  return next();
}

export function requireTrustedOrigin(clientOrigin) {
  return (request, response, next) => {
    if (request.get("origin") !== clientOrigin) {
      return response.status(403).json({ error: "Request origin is not allowed." });
    }

    return next();
  };
}
