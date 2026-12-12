import type { AD_CONDITIONS, AD_STATUSES } from "@/config/constants";

export type AdCondition = (typeof AD_CONDITIONS)[number];
export type AdStatus = (typeof AD_STATUSES)[number];

/** Ad as sent to the browser (serialized, populated). */
export type AdDTO = {
  _id: string;
  title: string;
  description: string;
  price: number;
  images: string[];
  condition: AdCondition;
  status: AdStatus;
  views: number;
  commentsCount?: number;
  location: { city: string; state: string };
  category: { _id: string; name: string; slug: string };
  seller: { _id: string; name: string; phone?: string; avatar?: string; createdAt: string };
  createdAt: string;
  updatedAt: string;
};

export type { Paginated } from "@/lib/paginate";
