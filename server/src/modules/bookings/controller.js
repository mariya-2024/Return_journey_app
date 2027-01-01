import mongoose from "mongoose";
import Booking from "../../models/Booking.js";
import Journey from "../../models/Journey.js";
import { findOrderedStopIndices, normalizeStopName } from "../journeys/matching.js";
import { serializeBooking } from "./serializeBooking.js";

function createConflict(message) {
  const error = new Error(message);
  error.status = 409;
  return error;
}

function ensureCurrentRoute(journey, booking) {
  if (journey.routeRevision !== booking.journeyRouteRevision) {
    throw createConflict("The driver changed this route. Please search again.");
  }

  const stopIndices = findOrderedStopIndices(
    journey.stops,
    booking.pickup,
    booking.drop,
  );
  if (
    !stopIndices ||
    stopIndices.pickupIndex !== booking.pickupIndex ||
    stopIndices.dropIndex !== booking.dropIndex
  ) {
    throw createConflict("This request no longer matches the driver's route.");
  }
}

function journeyForResponse(journey) {
  return {
    id: journey.id,
    departureAt: journey.departureAt,
    pricePerSeat: journey.pricePerSeat,
    seatsAvailable: journey.seatsAvailable,
    seatsTotal: journey.seatsTotal,
    stops: journey.stops,
    route: journey.route,
  };
}

export function createBookingsController() {
  return {
    async requestSeat(request, response) {
      const { journeyId, pickup, drop, offerAmount } = request.validatedBody;
      const journey = await Journey.findOne({
        _id: journeyId,
        status: "open",
        departureAt: { $gt: new Date() },
        seatsAvailable: { $gt: 0 },
      });

      if (!journey) {
        return response.status(409).json({
          error: "This journey is no longer available.",
        });
      }

      const stopIndices = findOrderedStopIndices(journey.stops, pickup, drop);
      if (!stopIndices) {
        return response.status(400).json({
          error: "Pickup must be on the route before the destination.",
        });
      }

      try {
        const [booking] = await Booking.create([
          {
            journey: journey.id,
            passenger: request.user.id,
            driver: journey.driver,
            pickup: journey.stops[stopIndices.pickupIndex].name,
            drop: journey.stops[stopIndices.dropIndex].name,
            pickupIndex: stopIndices.pickupIndex,
            dropIndex: stopIndices.dropIndex,
            journeyRouteRevision: journey.routeRevision,
            offerAmount,
          },
        ]);

        return response.status(201).json({
          booking: serializeBooking({
            ...booking.toObject(),
            journey: journeyForResponse(journey),
            driver: null,
            passenger: { name: request.user.name },
          }),
        });
      } catch (error) {
        if (error?.code === 11000) {
          return response.status(409).json({
            error: "You already have a pending request for this journey.",
          });
        }
        throw error;
      }
    },

    async listMine(request, response) {
      const filter =
        request.user.role === "driver"
          ? { driver: request.user.id }
          : { passenger: request.user.id };
      const bookings = await Booking.find(filter)
        .sort({ createdAt: -1 })
        .populate({ path: "journey", select: "departureAt pricePerSeat seatsAvailable seatsTotal stops route" })
        .populate({ path: "driver", select: "name phone vehicleType vehicleNumber" })
        .populate({ path: "passenger", select: "name phone" })
        .lean();

      return response.status(200).json({
        bookings: bookings.map(serializeBooking),
      });
    },

    async decide(request, response) {
      const { decision } = request.validatedBody;
      if (!/^[a-f\d]{24}$/i.test(request.params.id)) {
        return response.status(404).json({ error: "Booking request not found." });
      }

      const session = await mongoose.startSession();
      let updatedBooking;
      try {
        await session.withTransaction(async () => {
          const booking = await Booking.findOne({
            _id: request.params.id,
            driver: request.user.id,
            status: "pending",
          }).session(session);

          if (!booking) {
            throw createConflict("This booking request is no longer pending.");
          }

          if (decision === "accept") {
            const journey = await Journey.findById(booking.journey).session(session);
            if (!journey || journey.status !== "open" || journey.departureAt <= new Date()) {
              throw createConflict("This journey is no longer available.");
            }
            ensureCurrentRoute(journey, booking);

            const reservedJourney = await Journey.findOneAndUpdate(
              {
                _id: journey.id,
                status: "open",
                departureAt: { $gt: new Date() },
                seatsAvailable: { $gt: 0 },
                routeRevision: booking.journeyRouteRevision,
              },
              { $inc: { seatsAvailable: -1 } },
              { new: true, session },
            );
            if (!reservedJourney) {
              throw createConflict("No seats are available for this journey.");
            }
          }

          booking.status = decision === "accept" ? "accepted" : "rejected";
          booking.acceptedAt = decision === "accept" ? new Date() : null;
          await booking.save({ session });
          updatedBooking = booking;
        });
      } finally {
        await session.endSession();
      }

      const responseBooking = await Booking.findById(updatedBooking.id)
        .populate({ path: "journey", select: "departureAt pricePerSeat seatsAvailable seatsTotal stops route" })
        .populate({ path: "driver", select: "name phone vehicleType vehicleNumber" })
        .populate({ path: "passenger", select: "name phone" })
        .lean();
      return response.status(200).json({
        booking: serializeBooking(responseBooking),
      });
    },
  };
}
