export function serializeJourney(journey) {
  return {
    id: journey.id ?? journey._id?.toString(),
    driver: journey.driver?.toString() ?? journey.driver,
    stops: journey.stops.map((stop) => ({
      name: stop.name,
      latitude: stop.coordinates[1],
      longitude: stop.coordinates[0],
    })),
    departureAt: journey.departureAt,
    pricePerSeat: journey.pricePerSeat,
    seatsTotal: journey.seatsTotal,
    seatsAvailable: journey.seatsAvailable,
    route: journey.route,
    status: journey.status,
    createdAt: journey.createdAt,
    updatedAt: journey.updatedAt,
  };
}
