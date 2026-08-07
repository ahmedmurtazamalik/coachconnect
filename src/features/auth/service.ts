import { compare, hash } from "bcryptjs";
import { credentialsSchema, registrationSchema, type CredentialsInput, type RegistrationInput } from "./schemas";

export type AuthRole = "ATHLETE" | "COACH" | "DUAL";

export type StoredAuthUser = {
  id: string;
  email: string;
  name: string;
  role: AuthRole;
  passwordHash: string;
};

export type SafeAuthUser = Omit<StoredAuthUser, "passwordHash">;
export type FindUserByEmail = (email: string) => Promise<StoredAuthUser | null>;

function toSafeUser(user: StoredAuthUser): SafeAuthUser {
  return { id: user.id, email: user.email, name: user.name, role: user.role };
}

export function hashPassword(password: string): Promise<string> {
  return hash(password, 12);
}

export async function authenticateCredentials(
  input: CredentialsInput,
  findUserByEmail: FindUserByEmail,
): Promise<SafeAuthUser | null> {
  const parsed = credentialsSchema.safeParse(input);
  if (!parsed.success) return null;

  const user = await findUserByEmail(parsed.data.email);
  if (!user || !(await compare(parsed.data.password, user.passwordHash))) return null;

  return toSafeUser(user);
}

type NewStoredUser = Omit<StoredAuthUser, "id" | "role"> & { role: "ATHLETE" | "COACH" };

export type RegistrationRepository = {
  findByEmail: (email: string) => Promise<{ id: string } | null>;
  create: (input: NewStoredUser) => Promise<StoredAuthUser>;
};

export async function registerUser(
  input: RegistrationInput,
  repository: RegistrationRepository,
): Promise<SafeAuthUser> {
  const parsed = registrationSchema.parse(input);
  if (await repository.findByEmail(parsed.email)) throw new Error("EMAIL_TAKEN");

  const user = await repository.create({
    email: parsed.email,
    name: parsed.name,
    role: parsed.role,
    passwordHash: await hashPassword(parsed.password),
  });
  return toSafeUser(user);
}
