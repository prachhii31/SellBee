import type { AD_CONDITIONS, AD_STATUSES } from "@/config/constants";
import type { CreateAdInput } from "./ads.schema";
export type AdCondition = (typeof AD_CONDITIONS)[number];
export type AdStatus = (typeof AD_STATUSES)[number];

/** Ad as sent to the browser (serialized, populated). */
export type AdDTO = {
  featuredUntil?: string | null;
  _id: string;
  title: string;
  description: string;
  price: number;
  images: string[];
  condition: AdCondition;
  showPhoneNumber?: boolean;
  attributes?: CreateAdInput["attributes"];
  status: AdStatus;
  views: number;
  location: { city: string; state: string };
  category: {
  _id: string;
  name: string;
  slug: string;
  parent?: { _id: string; name: string; slug: string } | null;
};
  seller: { _id: string; name: string; phone?: string; avatar?: string; createdAt: string; eliteSeller?: boolean | null; eliteSellerUntil?: string | null };
  /** Missing only on very old ads saved before expiry existed. */
  expiresAt?: string;
  createdAt: string;
  updatedAt: string;
};

export type { Paginated } from "@/lib/paginate";
