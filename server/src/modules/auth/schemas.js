
import { z } from "zod";

const emailSchema = z
  .string()
  .trim()
  .email()
  .max(254)
  .transform((email) => email.toLowerCase());

// Validate password length BEFORE applying the byte validation.
const bcryptPasswordSchema = z
  .string()
  .max(72)
  .refine((password) => Buffer.byteLength(password, "utf8") <= 72, {
    message: "Password must be no more than 72 bytes.",
  });

// Registration requires at least 10 characters.
const passwordSchema = z
  .string()
  .min(10)
  .max(72)
  .refine((password) => Buffer.byteLength(password, "utf8") <= 72, {
    message: "Password must be no more than 72 bytes.",
  });

// Login only requires a non-empty password.
const loginPasswordSchema = z
  .string()
  .min(1)
  .max(72)
  .refine((password) => Buffer.byteLength(password, "utf8") <= 72, {
    message: "Password must be no more than 72 bytes.",
  });

export const registerSchema = z
  .object({
    name: z.string().trim().min(2).max(80),
    email: emailSchema,
    password: passwordSchema,
    role: z.enum(["passenger", "driver"]),
    phone: z.string().trim().max(24).optional().default(""),
    vehicleType: z.string().trim().max(60).optional().default(""),
    vehicleNumber: z.string().trim().max(24).optional().default(""),
  })
  .superRefine((account, context) => {
    if (account.role === "driver" && !account.vehicleType) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["vehicleType"],
        message: "Vehicle type is required for driver accounts.",
      });
    }
  });

export const loginSchema = z.object({
  email: emailSchema,
  password: loginPasswordSchema,
});

export function profileSchemaForRole(role) {
  const schema = z.object({
    name: z.string().trim().min(2).max(80),
    phone: z.string().trim().max(24).optional().default(""),
    vehicleType: z.string().trim().max(60).optional().default(""),
    vehicleNumber: z.string().trim().max(24).optional().default(""),
  });

  if (role !== "driver") return schema;

  return schema.superRefine((profile, context) => {
    if (!profile.vehicleType) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["vehicleType"],
        message: "Vehicle type is required for driver accounts.",
      });
    }
  });
}
