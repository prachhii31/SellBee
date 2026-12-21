import { AD_EXPIRY_DAYS, RENEW_WINDOW_DAYS } from "@/config/constants";

/*
 * Ad expiry helpers. No "server-only" and no database code, so both the
 * server (services) and the browser (badges, buttons) can use them.
 */

const DAY_MS = 24 * 60 * 60 * 1000;

/** When an ad posted or renewed right now will expire. */
export function getExpiryDate(from: Date = new Date()) {
  return new Date(from.getTime() + AD_EXPIRY_DAYS * DAY_MS);
}

/** Ads saved before expiry existed have no date: treat them as live. */
export function isExpired(expiresAt?: Date | string | null) {
  return expiresAt ? new Date(expiresAt).getTime() <= Date.now() : false;
}

/** Whole days left (0 or less means expired). */
export function daysLeft(expiresAt: Date | string) {
  return Math.ceil((new Date(expiresAt).getTime() - Date.now()) / DAY_MS);
}

/** Sellers may renew in the last few days, or any time after expiry. */
export function canRenew(expiresAt?: Date | string | null) {
  return expiresAt ? daysLeft(expiresAt) <= RENEW_WINDOW_DAYS : false;
}
