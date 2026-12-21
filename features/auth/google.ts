import "server-only";

/*
 * "Sign in with Google" using Google's standard OAuth 2.0 flow:
 *   1. getGoogleAuthUrl()  → we send the user to Google's consent screen
 *   2. Google sends them back to /api/auth/google/callback?code=...
 *   3. getGoogleProfile(code) → we swap the code for their name/email/photo
 * Setup: https://console.cloud.google.com → APIs & Services → Credentials → OAuth client ID (Web).
 */

/** Short-lived cookies that carry data across the trip to Google and back. */
export const GOOGLE_STATE_COOKIE = "google_oauth_state";
export const GOOGLE_NEXT_COOKIE = "google_oauth_next";

const AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const USERINFO_URL = "https://openidconnect.googleapis.com/v1/userinfo";

/** What Google tells us about the person. */
export type GoogleProfile = {
  sub: string; // Google's permanent id for this person
  email: string;
  email_verified: boolean;
  name?: string;
  picture?: string;
};

function getCredentials() {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) return null;
  return { clientId, clientSecret };
}

export const isGoogleConfigured = () => getCredentials() !== null;

/** Must exactly match an "Authorized redirect URI" in Google Cloud Console. */
export const googleRedirectUri = (origin: string) => `${origin}/api/auth/google/callback`;

export function getGoogleAuthUrl(origin: string, state: string) {
  const creds = getCredentials();
  if (!creds) throw new Error("Google login is not configured. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to .env.local");
  const params = new URLSearchParams({
    client_id: creds.clientId,
    redirect_uri: googleRedirectUri(origin),
    response_type: "code",
    scope: "openid email profile",
    state, // random value we check on the way back, so nobody can forge the callback
    prompt: "select_account", // always let them pick which Google account
  });
  return `${AUTH_URL}?${params}`;
}

export async function getGoogleProfile(code: string, origin: string): Promise<GoogleProfile> {
  const creds = getCredentials();
  if (!creds) throw new Error("Google login is not configured");

  // Swap the one-time code for an access token (server-to-server, uses our secret)
  const tokenRes = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: creds.clientId,
      client_secret: creds.clientSecret,
      redirect_uri: googleRedirectUri(origin),
      grant_type: "authorization_code",
    }),
  });
  if (!tokenRes.ok) throw new Error(`Google token exchange failed (${tokenRes.status})`);
  const { access_token } = (await tokenRes.json()) as { access_token: string };

  // Use the token to read their profile
  const profileRes = await fetch(USERINFO_URL, { headers: { Authorization: `Bearer ${access_token}` } });
  if (!profileRes.ok) throw new Error(`Google profile request failed (${profileRes.status})`);
  return (await profileRes.json()) as GoogleProfile;
}
