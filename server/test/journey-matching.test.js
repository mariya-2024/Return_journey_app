import assert from "node:assert/strict";
import { test } from "node:test";
import { findOrderedStopIndices, normalizeStopName } from "../src/modules/journeys/matching.js";

const stops = [
  { name: "Kochi" },
  { name: "Aluva" },
  { name: "Thrissur" },
  { name: "Palakkad" },
];

test("matching normalizes stop names and returns pickup-before-drop indices", () => {
  assert.deepEqual(findOrderedStopIndices(stops, "  aluva ", "THRISSUR"), {
    pickupIndex: 1,
    dropIndex: 2,
  });
  assert.equal(normalizeStopName("Thrissur"), normalizeStopName("  thrissur "));
});

test("matching excludes a reverse-direction search", () => {
  assert.equal(findOrderedStopIndices(stops, "Palakkad", "Kochi"), null);
});

test("matching selects a later drop for repeated stop names after pickup", () => {
  const loop = [{ name: "Town A" }, { name: "Town B" }, { name: "Town A" }];
  assert.deepEqual(findOrderedStopIndices(loop, "Town B", "Town A"), {
    pickupIndex: 1,
    dropIndex: 2,
  });
});
