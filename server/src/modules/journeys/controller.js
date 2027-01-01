import Journey from "../../models/Journey.js";
import { serializeJourney } from "./serializeJourney.js";
import { getRouteGeometry } from "./routeProvider.js";
import { findOrderedStopIndices, normalizeStopName } from "./matching.js";

function toJourneyFields(input, routeGeometry) {
  const stops = input.stops.map((stop) => ({
    name: stop.name,
    nameNormalized: normalizeStopName(stop.name),
    coordinates: [stop.longitude, stop.latitude],
  }));
  const seatsTotal = input.seatsTotal;

  return {
    stops,
    departureAt: new Date(input.departureAt),
    pricePerSeat: input.pricePerSeat,
    seatsTotal,
    seatsAvailable: seatsTotal,
    route: routeGeometry,
  };
}

function isOwnedBy(user, journey) {
  return journey.driver.toString() === user.id;
}

function routeOrderFilter(pickup, drop) {
  const stopNames = {
    $map: {
      input: "$stops",
      as: "stop",
      in: "$$stop.nameNormalized",
    },
  };
  const indices = { $range: [0, { $size: "$stops" }] };

  return {
    $expr: {
      $let: {
        vars: { stopNames },
        in: {
          $let: {
            vars: {
              pickupIndices: {
                $filter: {
                  input: indices,
                  as: "index",
                  cond: {
                    $eq: [
                      { $arrayElemAt: ["$$stopNames", "$$index"] },
                      normalizeStopName(pickup),
                    ],
                  },
                },
              },
              dropIndices: {
                $filter: {
                  input: indices,
                  as: "index",
                  cond: {
                    $eq: [
                      { $arrayElemAt: ["$$stopNames", "$$index"] },
                      normalizeStopName(drop),
                    ],
                  },
                },
              },
            },
            in: {
              $gt: [
                {
                  $size: {
                    $filter: {
                      input: "$$pickupIndices",
                      as: "pickupIndex",
                      cond: {
                        $gt: [
                          {
                            $size: {
                              $filter: {
                                input: "$$dropIndices",
                                as: "dropIndex",
                                cond: { $gt: ["$$dropIndex", "$$pickupIndex"] },
                              },
                            },
                          },
                          0,
                        ],
                      },
                    },
                  },
                },
                0,
              ],
            },
          },
        },
      },
    },
  };
}

export function createJourneysController({ routingBaseUrl }) {
  return {
    async search(request, response) {
      const { pickup, drop, departureAfter, departureBefore } = request.validatedQuery;
      const filter = {
        status: "open",
        seatsAvailable: { $gt: 0 },
        departureAt: { $gt: new Date() },
        "stops.nameNormalized": {
          $all: [normalizeStopName(pickup), normalizeStopName(drop)],
        },
        ...routeOrderFilter(pickup, drop),
      };

      if (departureAfter || departureBefore) {
        filter.departureAt = {
          $gt: new Date(),
          ...(departureAfter && { $gte: new Date(departureAfter) }),
          ...(departureBefore && { $lt: new Date(departureBefore) }),
        };
      }

      const candidates = await Journey.find(filter)
        .sort({ departureAt: 1 })
        .limit(51)
        .populate({ path: "driver", select: "name vehicleType vehicleNumber" })
        .lean();
      const matches = [];

      for (const candidate of candidates) {
        const stopIndices = findOrderedStopIndices(candidate.stops, pickup, drop);
        if (!stopIndices || !candidate.driver) continue;

        matches.push({
          id: candidate._id.toString(),
          pickupIndex: stopIndices.pickupIndex,
          dropIndex: stopIndices.dropIndex,
          pickup: candidate.stops[stopIndices.pickupIndex].name,
          drop: candidate.stops[stopIndices.dropIndex].name,
          stops: candidate.stops.map((stop) => ({
            name: stop.name,
            latitude: stop.coordinates[1],
            longitude: stop.coordinates[0],
          })),
          departureAt: candidate.departureAt,
          pricePerSeat: candidate.pricePerSeat,
          seatsAvailable: candidate.seatsAvailable,
          seatsTotal: candidate.seatsTotal,
          route: candidate.route,
          driver: {
            name: candidate.driver.name,
            vehicleType: candidate.driver.vehicleType,
            vehicleNumber: candidate.driver.vehicleNumber,
          },
        });
      }

      return response.status(200).json({
        journeys: matches.slice(0, 50),
        hasMore: matches.length > 50,
      });
    },

    async create(request, response) {
      const input = request.validatedBody;
      const stops = input.stops;
      let geometry;
      try {
        geometry = await getRouteGeometry(stops, routingBaseUrl);
      } catch (error) {
        return response.status(502).json({ error: error.message });
      }

      const journey = await Journey.create({
        driver: request.user.id,
        ...toJourneyFields(input, { type: geometry.type, coordinates: geometry.coordinates }),
      });

      return response.status(201).json({ journey: serializeJourney(journey) });
    },

    async listMine(request, response) {
      const journeys = await Journey.find({ driver: request.user.id })
        .sort({ departureAt: 1 })
        .lean();
      return response.status(200).json({ journeys: journeys.map(serializeJourney) });
    },

    async getMine(request, response) {
      const journey = await Journey.findById(request.params.id);
      if (!journey || !isOwnedBy(request.user, journey)) {
        return response.status(404).json({ error: "Journey not found." });
      }
      return response.status(200).json({ journey: serializeJourney(journey) });
    },

    async update(request, response) {
      const journey = await Journey.findById(request.params.id);
      if (!journey || !isOwnedBy(request.user, journey)) {
        return response.status(404).json({ error: "Journey not found." });
      }
      if (journey.status !== "open") {
        return response.status(409).json({ error: "Only open journeys can be edited." });
      }
      if (journey.seatsAvailable < journey.seatsTotal) {
        return response.status(409).json({
          error: "Journeys with confirmed bookings cannot be edited.",
        });
      }

      const input = request.validatedBody;
      let geometry;
      try {
        geometry = await getRouteGeometry(input.stops, routingBaseUrl);
      } catch (error) {
        return response.status(502).json({ error: error.message });
      }

      const fields = toJourneyFields(input, {
        type: geometry.type,
        coordinates: geometry.coordinates,
      });
      const updatedJourney = await Journey.findOneAndUpdate(
        {
          _id: journey.id,
          driver: request.user.id,
          status: "open",
          seatsAvailable: journey.seatsTotal,
          routeRevision: journey.routeRevision,
        },
        { $set: fields, $inc: { routeRevision: 1 } },
        { new: true, runValidators: true },
      );
      if (!updatedJourney) {
        return response.status(409).json({
          error: "This journey changed while you were editing it. Reload and try again.",
        });
      }

      return response.status(200).json({ journey: serializeJourney(updatedJourney) });
    },

    async remove(request, response) {
      const journey = await Journey.findById(request.params.id);
      if (!journey || !isOwnedBy(request.user, journey)) {
        return response.status(404).json({ error: "Journey not found." });
      }
      if (journey.status !== "open") {
        return response.status(409).json({ error: "Only open journeys can be cancelled." });
      }
      if (journey.seatsAvailable < journey.seatsTotal) {
        return response.status(409).json({
          error: "Journeys with confirmed bookings cannot be cancelled.",
        });
      }

      const cancelledJourney = await Journey.findOneAndUpdate(
        {
          _id: journey.id,
          driver: request.user.id,
          status: "open",
          seatsAvailable: journey.seatsTotal,
          routeRevision: journey.routeRevision,
        },
        { $set: { status: "cancelled" }, $inc: { routeRevision: 1 } },
        { new: true, runValidators: true },
      );
      if (!cancelledJourney) {
        return response.status(409).json({
          error: "This journey changed while you were cancelling it. Reload and try again.",
        });
      }
      return response.status(200).json({ journey: serializeJourney(cancelledJourney) });
    },
  };
}
