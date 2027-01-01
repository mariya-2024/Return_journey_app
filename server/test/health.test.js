import assert from "node:assert/strict";
import { once } from "node:events";
import { after, test } from "node:test";
import { createApp } from "../src/app.js";

const app = createApp();
const server = app.listen(0);
await once(server, "listening");

after(
  () =>
    new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    }),
);

test("health endpoint reports API and database state", async () => {
  const address = server.address();
  const response = await fetch(`http://127.0.0.1:${address.port}/api/health`);

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    status: "ok",
    service: "Return Journey API",
    database: "disconnected",
  });
});
