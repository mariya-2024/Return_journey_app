import Booking from "../../models/Booking.js";
import Journey from "../../models/Journey.js";

function createForbidden(message) {
  const error = new Error(message);
  error.status = 403;
  return error;
}

export function canReadLocationSnapshot({
  role,
  userId,
  journeyDriverId,
  hasAcceptedBooking,
}) {
  if (role === "passenger") return Boolean(hasAcceptedBooking);
  return role === "driver" && journeyDriverId.toString() === userId;
}

function serializeSnapshot(journey) {
  if (!journey.locationSnapshot?.coordinates || !journey.locationSnapshot.sharedAt) {
    return null;
  }

  return {
    longitude: journey.locationSnapshot.coordinates[0],
    latitude: journey.locationSnapshot.coordinates[1],
    sharedAt: journey.locationSnapshot.sharedAt,
  };
}

export function createLocationController() {
  return {
    async share(request, response) {
      const journeyId = request.params.journeyId;
      if (!/^[a-f\d]{24}$/i.test(journeyId)) {
        return response.status(404).json({ error: "Journey not found." });
      }

      const journey = await Journey.findOne({
        _id: journeyId,
        driver: request.user.id,
        status: { $ne: "cancelled" },
      });
      if (!journey) {
        return response.status(404).json({ error: "Journey not found." });
      }

      const { latitude, longitude } = request.validatedBody;
      const sharedAt = new Date();
      journey.locationSnapshot = {
        coordinates: [longitude, latitude],
        sharedAt,
      };
      await journey.save();

      return response.status(200).json({
        locationSnapshot: serializeSnapshot(journey),
      });
    },

    async get(request, response) {
      const journeyId = request.params.journeyId;
      if (!/^[a-f\d]{24}$/i.test(journeyId)) {
        return response.status(404).json({ error: "Journey not found." });
      }

      const journey = await Journey.findById(journeyId);
      if (!journey) {
        return response.status(404).json({ error: "Journey not found." });
      }

      let hasAcceptedBooking = false;
      if (request.user.role === "passenger") {
        hasAcceptedBooking = Boolean(await Booking.exists({
          journey: journey.id,
          passenger: request.user.id,
          status: "accepted",
        }));
      }

      if (!canReadLocationSnapshot({
        role: request.user.role,
        userId: request.user.id,
        journeyDriverId: journey.driver.toString(),
        hasAcceptedBooking,
      })) {
        throw createForbidden("Location is available only to the driver or confirmed passengers.");
      }

      return response.status(200).json({
        locationSnapshot: serializeSnapshot(journey),
      });
    },
  };
}
