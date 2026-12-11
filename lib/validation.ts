import { z } from "zod";

/** Reusable Zod building blocks. Safe to import on server and client. */

const OBJECT_ID = /^[a-f\d]{24}$/i;

export const isObjectId = (value: string) => OBJECT_ID.test(value);

export const objectIdSchema = z.string().regex(OBJECT_ID, "Invalid id");

export const pageSchema = z.coerce.number().int().min(1).default(1);

/** Optional number from a query string: "" and missing both become undefined. */
export const optionalNumber = z.preprocess(
  (v) => (v === "" || v == null ? undefined : v),
  z.coerce.number().min(0).optional(),
);
