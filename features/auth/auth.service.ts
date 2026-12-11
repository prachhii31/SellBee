import "server-only";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { HttpError } from "@/lib/response";
import { createSession, deleteSession, getSessionUserId } from "@/lib/session";
import { User } from "./user.model";
import type { LoginInput, RegisterInput } from "./auth.schema";
import type { PublicUser } from "./auth.types";

function toPublicUser(user: {
  _id: unknown;
  name: string;
  email: string;
  phone?: string | null;
  avatar?: string | null;
  createdAt: Date;
}): PublicUser {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    phone: user.phone ?? undefined,
    avatar: user.avatar ?? undefined,
    createdAt: user.createdAt.toISOString(),
  };
}

export async function register(input: RegisterInput) {
  await connectDB();
  if (await User.exists({ email: input.email })) {
    throw new HttpError(409, "An account with this email already exists");
  }
  const user = await User.create({
    ...input,
    phone: input.phone || undefined,
    password: await bcrypt.hash(input.password, 10),
  });
  await createSession(String(user._id));
  return toPublicUser(user);
}

export async function login(input: LoginInput) {
  await connectDB();
  const user = await User.findOne({ email: input.email }).select("+password");
  if (!user || !(await bcrypt.compare(input.password, user.password))) {
    throw new HttpError(401, "Invalid email or password");
  }
  await createSession(String(user._id));
  return toPublicUser(user);
}

export const logout = deleteSession;

export async function getCurrentUser(): Promise<PublicUser | null> {
  const userId = await getSessionUserId();
  if (!userId) return null;
  await connectDB();
  const user = await User.findById(userId).lean();
  return user ? toPublicUser(user) : null;
}
