import { z } from "zod";

const emailSchema = z.string().trim().email().transform((value) => value.toLowerCase());

export const registrationSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: emailSchema,
  password: z.string().min(12).max(72),
  role: z.enum(["ATHLETE", "COACH"]),
});

export const credentialsSchema = z.object({
  email: emailSchema,
  password: z.string().min(1).max(72),
});

export type RegistrationInput = z.infer<typeof registrationSchema>;
export type CredentialsInput = z.infer<typeof credentialsSchema>;
