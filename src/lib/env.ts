import { z } from "zod";

const authSecretMessage = "Generate AUTH_SECRET with `openssl rand -base64 32`; placeholders are not allowed.";

const serverEnvSchema = z.object({
  DATABASE_URL: z.string().min(1),
  AUTH_SECRET: z
    .string()
    .min(32, authSecretMessage)
    .refine((value) => !/(replace-with|change-me|placeholder)/i.test(value), authSecretMessage),
  NEXTAUTH_URL: z.string().url().default("http://localhost:3000"),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

export function parseServerEnv(input: Record<string, string | undefined>): ServerEnv {
  return serverEnvSchema.parse(input);
}
