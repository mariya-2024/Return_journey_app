export function normalizeStopName(name) {
  return name
    .normalize("NFKC")
    .trim()
    .replace(/\s+/g, " ")
    .toLocaleLowerCase("en");
}

export function findOrderedStopIndices(stops, pickup, drop) {
  const pickupName = normalizeStopName(pickup);
  const dropName = normalizeStopName(drop);

  for (let pickupIndex = 0; pickupIndex < stops.length - 1; pickupIndex += 1) {
    if (
      normalizeStopName(stops[pickupIndex].nameNormalized ?? stops[pickupIndex].name) !==
      pickupName
    ) continue;

    for (let dropIndex = pickupIndex + 1; dropIndex < stops.length; dropIndex += 1) {
      if (
        normalizeStopName(stops[dropIndex].nameNormalized ?? stops[dropIndex].name) ===
        dropName
      ) {
        return { pickupIndex, dropIndex };
      }
    }
  }

  return null;
}
