/** A buyer's shared interest + meetup pin, as the seller sees it. */
export type InterestDTO = {
  _id: string;
  message?: string;
  location: { lat: number; lng: number };
  area?: string;
  expiresAt: string;
  createdAt: string;
  ad: { _id: string; title: string; images: string[] } | null;
  buyer: { _id: string; name: string; avatar?: string; phone?: string } | null;
};

/** The current buyer's own share on one ad. */
export type MyInterest = { _id: string; expiresAt: string };
