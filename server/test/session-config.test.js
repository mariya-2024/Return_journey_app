import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { test } from "node:test";
import { isValidJwtSecret } from "../src/config/session.js";

test("session secret accepts canonical base64url encoding of 32 random bytes", () => {
  const secret = randomBytes(32).toString("base64url");

  assert.equal(isValidJwtSecret(secret), true);
});

test("session secret rejects short or non-canonical values", () => {
  assert.equal(isValidJwtSecret("too-short"), false);
  assert.equal(isValidJwtSecret(`${"a".repeat(42)}=`), false);
});
