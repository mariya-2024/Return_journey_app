import dotenv from "dotenv";
import { isValidJwtSecret } from "./session.js";

dotenv.config();

const port = Number.parseInt(process.env.PORT ?? "5000", 10);
const jwtSecret = process.env.JWT_SECRET;

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535.");
}

if (!isValidJwtSecret(jwtSecret)) {
  throw new Error("JWT_SECRET must be a securely generated 32-byte base64url value.");
}

export const env = {
  port,
  clientOrigin: process.env.CLIENT_ORIGIN ?? "http://localhost:5173",
  mongoUri: process.env.MONGODB_URI,
  routingBaseUrl: process.env.ROUTING_BASE_URL ?? "https://router.project-osrm.org",
  jwtSecret,
  cookieSecure:
    process.env.COOKIE_SECURE === "true" || process.env.NODE_ENV === "production",
};
