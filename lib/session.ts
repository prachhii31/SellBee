import "server-only";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { AUTH_COOKIE, AUTH_TOKEN_TTL_DAYS } from "@/config/constants";

import { User } from "@/features/auth/user.model";
import { connectDB } from "./db";
type TokenPayload = { sub: string };

function getSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is not set. Add it to .env.local");
  return secret;
}

export async function createSession(userId: string) {
  const token = jwt.sign({ sub: userId } satisfies TokenPayload, getSecret(), {
    expiresIn: `${AUTH_TOKEN_TTL_DAYS}d`,
  });
  (await cookies()).set(AUTH_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: AUTH_TOKEN_TTL_DAYS * 24 * 60 * 60,
  });
}

export async function deleteSession() {
  (await cookies()).delete(AUTH_COOKIE);
}

/** The signed-in user's id, or null if there is no valid session. */
export async function getSessionUserId(): Promise<string | null> {
  const token = (await cookies()).get(AUTH_COOKIE)?.value;
  if (!token) return null;
  let id: string;
  try {
    id = (jwt.verify(token, getSecret()) as TokenPayload).sub;
  } catch {
    return null;
  }
  if (!id) return null;
  await connectDB();
  return await User.exists({ _id: id, isBlocked: { $ne: true } }) ? id : null;
}
