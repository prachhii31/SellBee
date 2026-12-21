/** The user shape that is safe to send to the browser. */
export type PublicUser = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  role?: "user" | "admin";
  createdAt: string;
};

/** Public seller info shown on /users/[id]: safe for anyone to see. */
export type SellerProfile = Pick<PublicUser, "id" | "name" | "avatar" | "createdAt">;
