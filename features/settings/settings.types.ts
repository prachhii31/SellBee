import { AD_EXPIRY_DAYS, APP_NAME, MAX_AD_IMAGES } from "@/config/constants";

/** Hard upper limit for photos per ad, whatever the admin sets. */
export const MAX_AD_IMAGES_CEILING = 20;

export type SiteSettings = {
  // General
  siteName: string;
  contactEmail: string;
  contactPhone: string;
  announcement: string;
  // Maintenance
  maintenanceMode: boolean;
  maintenanceMessage: string;
  // Ads
  adExpiryDays: number;
  maxAdImages: number;
  requireAdApproval: boolean; // used by Ad moderation module
  maxAdsPerDay: number;       // used by Fraud & spam module
  // Spam
  bannedWords: string[];      // used by Fraud & spam module
  // Money
  premiumPrice: number;       // used by Payments module
};

export const DEFAULT_SETTINGS: SiteSettings = {
  siteName: APP_NAME,
  contactEmail: "",
  contactPhone: "",
  announcement: "",
  maintenanceMode: false,
  maintenanceMessage: "We're doing some maintenance. Please check back soon.",
  adExpiryDays: AD_EXPIRY_DAYS,
  maxAdImages: MAX_AD_IMAGES,
  requireAdApproval: false,
  maxAdsPerDay: 10,
  bannedWords: [],
  premiumPrice: 500,
};

/** Safe to send to anyone. */
export type PublicSettings = Pick<
  SiteSettings,
  "siteName" | "contactEmail" | "contactPhone" | "announcement" | "adExpiryDays" | "maxAdImages" | "premiumPrice"
>;