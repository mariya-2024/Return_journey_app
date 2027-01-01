import assert from "node:assert/strict";
import { test } from "node:test";
import { loginSchema, profileSchemaForRole, registerSchema } from "../src/modules/auth/schemas.js";

const validRegistration = {
  name: "Riya Driver",
  email: "RIYA@example.com",
  password: "A-longer-password-123",
  role: "driver",
  vehicleType: "Auto rickshaw",
};

test("registration normalizes email and retains role-specific profile data", () => {
  const result = registerSchema.safeParse(validRegistration);

  assert.equal(result.success, true);
  assert.equal(result.data.email, "riya@example.com");
  assert.equal(result.data.role, "driver");
});

test("registration requires a vehicle type for driver accounts", () => {
  const result = registerSchema.safeParse({
    ...validRegistration,
    vehicleType: "",
  });

  assert.equal(result.success, false);
  assert.ok(result.error.issues.some((issue) => issue.path[0] === "vehicleType"));
});

test("passwords exceeding bcrypt's UTF-8 byte limit are rejected", () => {
  const result = registerSchema.safeParse({
    ...validRegistration,
    password: `${"😀".repeat(18)}x`,
  });

  assert.equal(result.success, false);
});

test("a password exactly at bcrypt's UTF-8 byte limit is accepted", () => {
  const password = "😀".repeat(18);

  assert.equal(Buffer.byteLength(password, "utf8"), 72);
  assert.equal(
    registerSchema.safeParse({ ...validRegistration, password }).success,
    true,
  );
  assert.equal(
    loginSchema.safeParse({ email: "riya@example.com", password }).success,
    true,
  );
});

test("driver profile edits cannot remove required vehicle type", () => {
  const result = profileSchemaForRole("driver").safeParse({
    name: "Riya Driver",
    vehicleType: "",
  });

  assert.equal(result.success, false);
});

test("login accepts only email and password credentials", () => {
  const result = loginSchema.safeParse({
    email: "RIYA@example.com",
    password: "A-longer-password-123",
  });

  assert.equal(result.success, true);
  assert.equal(result.data.email, "riya@example.com");
});
