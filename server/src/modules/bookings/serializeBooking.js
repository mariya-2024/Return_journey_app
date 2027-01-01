function serializePerson(person, includePhone) {
  if (!person) return null;

  return {
    name: person.name,
    ...(person.vehicleType !== undefined && { vehicleType: person.vehicleType }),
    ...(person.vehicleNumber !== undefined && { vehicleNumber: person.vehicleNumber }),
    ...(includePhone && { phone: person.phone }),
  };
}

export function serializeBooking(booking) {
  const confirmed = booking.status === "accepted";
  const journey = booking.journey;

  return {
    id: booking.id ?? booking._id?.toString(),
    status: booking.status,
    pickup: booking.pickup,
    drop: booking.drop,
    pickupIndex: booking.pickupIndex,
    dropIndex: booking.dropIndex,
    offerAmount: booking.offerAmount,
    createdAt: booking.createdAt,
    acceptedAt: booking.acceptedAt,
    journey: journey
      ? {
          id: journey.id ?? journey._id?.toString(),
          departureAt: journey.departureAt,
          pricePerSeat: journey.pricePerSeat,
          seatsAvailable: journey.seatsAvailable,
          seatsTotal: journey.seatsTotal,
          stops: journey.stops.map((stop) => ({
            name: stop.name,
            latitude: stop.coordinates[1],
            longitude: stop.coordinates[0],
          })),
          route: journey.route,
        }
      : null,
    driver: serializePerson(booking.driver, confirmed),
    passenger: serializePerson(booking.passenger, confirmed),
  };
}
