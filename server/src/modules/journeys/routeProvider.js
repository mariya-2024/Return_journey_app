const DEFAULT_ROUTING_BASE_URL = "https://router.project-osrm.org";
const ROUTE_TIMEOUT_MS = 8000;

export async function getRouteGeometry(stops, baseUrl = DEFAULT_ROUTING_BASE_URL) {
  const coordinates = stops
    .map(({ longitude, latitude }) => `${longitude},${latitude}`)
    .join(";");
  const url = new URL(
    `/route/v1/driving/${coordinates}`,
    baseUrl,
  );
  url.searchParams.set("overview", "full");
  url.searchParams.set("geometries", "geojson");
  url.searchParams.set("steps", "false");

  let response;
  try {
    response = await fetch(url, {
      signal: AbortSignal.timeout(ROUTE_TIMEOUT_MS),
      headers: { Accept: "application/json" },
    });
  } catch (error) {
    throw new Error("Route service is unavailable. Please try again later.", {
      cause: error,
    });
  }

  if (!response.ok) {
    throw new Error(`Route service returned HTTP ${response.status}.`);
  }

  const result = await response.json();
  const geometry = result.routes?.[0]?.geometry;

  if (
    result.code !== "Ok" ||
    geometry?.type !== "LineString" ||
    !Array.isArray(geometry.coordinates) ||
    geometry.coordinates.length < 2 ||
    geometry.coordinates.some(
      (point) =>
        !Array.isArray(point) ||
        point.length !== 2 ||
        !point.every(Number.isFinite) ||
        point[0] < -180 ||
        point[0] > 180 ||
        point[1] < -90 ||
        point[1] > 90,
    )
  ) {
    throw new Error("Route service could not find a valid road route for these stops.");
  }

  return geometry;
}
