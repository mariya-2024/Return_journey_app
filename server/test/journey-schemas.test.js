import assert from "node:assert/strict";
import { test } from "node:test";
import {
  journeyInputSchema,
  journeySearchSchema,
} from "../src/modules/journeys/schemas.js";

function validJourney(overrides = {}) {
  return {
    stops: [
      { name: "Kochi", latitude: 9.9312, longitude: 76.2673 },
      { name: "Thrissur", latitude: 10.5276, longitude: 76.2144 },
    ],
    departureAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    pricePerSeat: 250,
    seatsTotal: 3,
    ...overrides,
  };
}

test("journey input accepts ordered stops with valid coordinates and trip details", () => {
  assert.equal(journeyInputSchema.safeParse(validJourney()).success, true);
});

test("journey input rejects invalid coordinates and duplicate endpoints", () => {
  assert.equal(
    journeyInputSchema.safeParse(
      validJourney({
        stops: [
          { name: "Kochi", latitude: 91, longitude: 76 },
          { name: "Kochi", latitude: 9, longitude: 76 },
        ],
      }),
    ).success,
    false,
  );
});

test("journey input rejects past departure dates and out-of-range seats", () => {
  assert.equal(
    journeyInputSchema.safeParse(
      validJourney({
        departureAt: new Date(Date.now() - 60_000).toISOString(),
        seatsTotal: 9,
      }),
    ).success,
    false,
  );
});

test("journey search requires distinct pickup and destination and an ordered date window", () => {
  const date = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  assert.equal(
    journeySearchSchema.safeParse({ pickup: "Kochi", drop: "kochi" }).success,
    false,
  );
  assert.equal(
    journeySearchSchema.safeParse({
      pickup: "Kochi",
      drop: "Thrissur",
      departureAfter: date,
      departureBefore: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
    }).success,
    false,
  );
});
