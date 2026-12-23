export type Entry = {
  id: string;
  mine: boolean;
  text?: string;
  offer?: number;
  time: string;
  read: boolean;
};

export type Thread = {
  ad: string;
  title: string;
  price: number;
  buyer: string;
  name: string;
  active: boolean;
  messages: Entry[];
  more: boolean;
};

export type Summary = Pick<Thread, "ad" | "title" | "buyer" | "name"> & {
  unread: number;
  text?: string;
  offer?: number;
};
