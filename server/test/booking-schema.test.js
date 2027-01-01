import assert from "node:assert/strict";
import { test } from "node:test";
import { bookingDecisionSchema, bookingRequestSchema } from "../src/modules/bookings/schemas.js";
import { serializeBooking } from "../src/modules/bookings/serializeBooking.js";

test("booking request accepts one valid offer and ordered route selection", () => {
  const parsed = bookingRequestSchema.safeParse({
    journeyId: "507f1f77bcf86cd799439011",
    pickup: "Aluva",
    drop: "Thrissur",
    offerAmount: 350,
  });
  assert.equal(parsed.success, true);
});

test("booking request rejects malformed journey IDs and invalid offers", () => {
  assert.equal(
    bookingRequestSchema.safeParse({
      journeyId: "not-an-id",
      pickup: "Aluva",
      drop: "Thrissur",
      offerAmount: 0,
    }).success,
    false,
  );
});

test("drivers can decide only by accepting or rejecting", () => {
  assert.equal(bookingDecisionSchema.safeParse({ decision: "accept" }).success, true);
  assert.equal(bookingDecisionSchema.safeParse({ decision: "cancel" }).success, false);
});

test("pending bookings do not disclose either party's phone number", () => {
  const serialized = serializeBooking({
    id: "booking-id",
    status: "pending",
    driver: { name: "Driver", phone: "111" },
    passenger: { name: "Passenger", phone: "222" },
    journey: null,
  });

  assert.equal("phone" in serialized.driver, false);
  assert.equal("phone" in serialized.passenger, false);
});

test("accepted bookings expose contact phone numbers", () => {
  const serialized = serializeBooking({
    id: "booking-id",
    status: "accepted",
    driver: { name: "Driver", phone: "111" },
    passenger: { name: "Passenger", phone: "222" },
    journey: null,
  });

  assert.equal(serialized.driver.phone, "111");
  assert.equal(serialized.passenger.phone, "222");
});
