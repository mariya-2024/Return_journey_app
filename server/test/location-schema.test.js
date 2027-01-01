import assert from "node:assert/strict";
import { test } from "node:test";
import { locationSnapshotSchema } from "../src/modules/location/schemas.js";
import { canReadLocationSnapshot } from "../src/modules/location/controller.js";

test("location snapshots accept finite latitude and longitude", () => {
  const parsed = locationSnapshotSchema.safeParse({
    latitude: 10.5276,
    longitude: 76.2144,
  });

  assert.equal(parsed.success, true);
});

test("location snapshots reject coordinates outside geographic bounds", () => {
  assert.equal(
    locationSnapshotSchema.safeParse({
      latitude: 91,
      longitude: 76,
    }).success,
    false,
  );
  assert.equal(
    locationSnapshotSchema.safeParse({
      latitude: 10,
      longitude: -181,
    }).success,
    false,
  );
});

test("only confirmed passengers or the journey owner can read location", () => {
  assert.equal(
    canReadLocationSnapshot({
      role: "passenger",
      userId: "passenger-id",
      journeyDriverId: "driver-id",
      hasAcceptedBooking: true,
    }),
    true,
  );
  assert.equal(
    canReadLocationSnapshot({
      role: "passenger",
      userId: "passenger-id",
      journeyDriverId: "driver-id",
      hasAcceptedBooking: false,
    }),
    false,
  );
  assert.equal(
    canReadLocationSnapshot({
      role: "driver",
      userId: "driver-id",
      journeyDriverId: "driver-id",
      hasAcceptedBooking: false,
    }),
    true,
  );
});
