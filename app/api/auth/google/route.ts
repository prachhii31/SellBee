import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { safeNext } from "@/lib/utils";
import {
  GOOGLE_NEXT_COOKIE,
  GOOGLE_STATE_COOKIE,
  getGoogleAuthUrl,
  isGoogleConfigured,
} from "@/features/auth/google";

/** GET /api/auth/google?next=/my-ads → step 1: send the user to Google. */
export async function GET(req: NextRequest) {
  const next = safeNext(req.nextUrl.searchParams.get("next"));
  const portal = /^\/admin(?:\/|$)/.test(next) ? "/admin-login" : "/login";
  if (!isGoogleConfigured()) redirect(portal + "?error=google_not_configured");

  const state = randomBytes(16).toString("hex");
  const store = await cookies();
  const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const, // "lax" so the cookie comes back when Google redirects to us
    path: "/",
    maxAge: 10 * 60, // 10 minutes is plenty to pick an account
  };
  store.set(GOOGLE_STATE_COOKIE, state, options);
  store.set(GOOGLE_NEXT_COOKIE, next, options);

  redirect(getGoogleAuthUrl(req.nextUrl.origin, state));
}
