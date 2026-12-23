import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { safeNext } from "@/lib/utils";
import { loginWithGoogle } from "@/features/auth/auth.service";
import { GOOGLE_NEXT_COOKIE, GOOGLE_STATE_COOKIE, getGoogleProfile } from "@/features/auth/google";

/** GET /api/auth/google/callback?code=...&state=... → step 2: Google sends the user back here. */
export async function GET(req: NextRequest) {
  const { searchParams, origin } = req.nextUrl;
  const store = await cookies();
  const savedState = store.get(GOOGLE_STATE_COOKIE)?.value;
  const next = safeNext(store.get(GOOGLE_NEXT_COOKIE)?.value);
  const admin = /^\/admin(?:\/|$)/.test(next);
  const portal = admin ? "/admin-login" : "/login";
  store.delete(GOOGLE_STATE_COOKIE);
  store.delete(GOOGLE_NEXT_COOKIE);

  // The user clicked "Cancel" on Google's page
  if (searchParams.get("error")) redirect(portal + "?error=google_cancelled");

  // The state must match the one we saved, otherwise this request didn't start on our site
  const code = searchParams.get("code");
  if (!code || !savedState || searchParams.get("state") !== savedState) redirect(portal + "?error=google_failed");

  try {
    await loginWithGoogle(await getGoogleProfile(code, origin), admin); // sets our normal login cookie
  } catch (err) {
    console.error("Google login failed:", err);
    redirect(portal + "?error=google_failed");
  }
  redirect(next);
}
