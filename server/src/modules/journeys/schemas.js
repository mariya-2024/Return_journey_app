import { z } from "zod";
import { normalizeStopName } from "./matching.js";

const stopSchema = z.object({
  name: z.string().trim().min(2).max(100),
  latitude: z.number().finite().min(-90).max(90),
  longitude: z.number().finite().min(-180).max(180),
});

export const journeyInputSchema = z
  .object({
    stops: z.array(stopSchema).min(2).max(25),
    departureAt: z.string().datetime({ offset: true }),
    pricePerSeat: z.number().int().min(1).max(100000),
    seatsTotal: z.number().int().min(1).max(8),
  })
  .superRefine((journey, context) => {
    if (Date.parse(journey.departureAt) <= Date.now()) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["departureAt"],
        message: "Departure must be in the future.",
      });
    }

    if (
      normalizeStopName(journey.stops[0].name) ===
      normalizeStopName(journey.stops[journey.stops.length - 1].name)
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["stops"],
        message: "Starting point and destination must be different.",
      });
    }
  });

export const journeySearchSchema = z
  .object({
    pickup: z.string().trim().min(2).max(100),
    drop: z.string().trim().min(2).max(100),
    departureAfter: z.string().datetime({ offset: true }).optional(),
    departureBefore: z.string().datetime({ offset: true }).optional(),
  })
  .superRefine((query, context) => {
    if (
      query.departureAfter &&
      query.departureBefore &&
      Date.parse(query.departureAfter) >= Date.parse(query.departureBefore)
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["departureBefore"],
        message: "End of departure window must be after its start.",
      });
    }

    if (normalizeStopName(query.pickup) === normalizeStopName(query.drop)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["drop"],
        message: "Pickup and destination must be different.",
      });
    }
  });
