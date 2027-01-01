import { z } from "zod";

const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i, "Invalid journey ID.");

export const bookingRequestSchema = z.object({
  journeyId: objectIdSchema,
  pickup: z.string().trim().min(2).max(100),
  drop: z.string().trim().min(2).max(100),
  offerAmount: z.number().int().min(1).max(100000),
});

export const bookingDecisionSchema = z.object({
  decision: z.enum(["accept", "reject"]),
});
