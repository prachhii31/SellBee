/** The user shape that is safe to send to the browser. */
export type PublicUser = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  createdAt: string;
};
