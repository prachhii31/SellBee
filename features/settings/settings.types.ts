import { AD_EXPIRY_DAYS, APP_NAME, MAX_AD_IMAGES } from "@/config/constants";

/** Hard upper limit for photos per ad. */
export const MAX_AD_IMAGES_CEILING = 20;

export type SiteSettings = {
  // General
  siteName: string;
  contactEmail: string;
  contactPhone: string;
  announcement: string;
  // Ads
  adExpiryDays: number;
  maxAdImages: number;
  // Money
  premiumPrice: number;       // used by Payments module
};

export const DEFAULT_SETTINGS: SiteSettings = {
  siteName: APP_NAME,
  contactEmail: "",
  contactPhone: "",
  announcement: "",
  adExpiryDays: AD_EXPIRY_DAYS,
  maxAdImages: MAX_AD_IMAGES,
  premiumPrice: 500,
};

/** Safe to send to anyone. */
export type PublicSettings = Pick<
  SiteSettings,
  "siteName" | "contactEmail" | "contactPhone" | "announcement" | "adExpiryDays" | "maxAdImages" | "premiumPrice"
>;