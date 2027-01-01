import bcrypt from "bcryptjs";
import User from "../../models/User.js";
import { createSessionToken } from "../../middleware/auth.js";
import { serializeUser } from "./serializeUser.js";

const SESSION_COOKIE = "return_journey_session";
const SESSION_MAX_AGE = 60 * 60 * 1000;
const DUMMY_PASSWORD_HASH = await bcrypt.hash("return-journey-dummy-password", 12);

function sessionCookieOptions(secure) {
  return {
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/api",
    maxAge: SESSION_MAX_AGE,
  };
}

function establishSession(response, user, { jwtSecret, cookieSecure }) {
  const token = createSessionToken(user.id, jwtSecret);
  response.cookie(SESSION_COOKIE, token, sessionCookieOptions(cookieSecure));
}

export function createAuthController({ jwtSecret, cookieSecure }) {
  return {
    async register(request, response) {
      const { password, ...account } = request.validatedBody;
      const passwordHash = await bcrypt.hash(password, 12);
      const user = await User.create({ ...account, passwordHash });

      establishSession(response, user, { jwtSecret, cookieSecure });
      return response.status(201).json({ user: serializeUser(user) });
    },

    async login(request, response) {
      const { email, password } = request.validatedBody;
      const user = await User.findOne({ email }).select("+passwordHash");
      const passwordMatches = user
        ? await bcrypt.compare(password, user.passwordHash)
        : await bcrypt.compare(password, DUMMY_PASSWORD_HASH);

      if (!user || !passwordMatches) {
        return response.status(401).json({ error: "Email or password is incorrect." });
      }

      establishSession(response, user, { jwtSecret, cookieSecure });
      return response.status(200).json({ user: serializeUser(user) });
    },

    logout(_request, response) {
      const options = sessionCookieOptions(cookieSecure);
      delete options.maxAge;
      response.clearCookie(SESSION_COOKIE, options);
      return response.status(200).json({ message: "Signed out." });
    },

    currentUser(request, response) {
      return response.status(200).json({ user: serializeUser(request.user) });
    },
  };
}
