import "server-only";
import type { Model, PopulateOptions, QueryFilter, SortOrder } from "mongoose";
import { serialize } from "./utils";

export type Paginated<T> = {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

type PaginateOptions<TDoc> = {
  filter?: QueryFilter<TDoc>;
  sort?: Record<string, SortOrder>;
  page?: number;
  pageSize: number;
  populate?: PopulateOptions[];
};

/** Runs a paged find + count in parallel and returns browser-safe items. */
export async function paginate<TDoc, TOut>(
  model: Model<TDoc>,
  { filter = {}, sort = { createdAt: -1 }, page = 1, pageSize, populate = [] }: PaginateOptions<TDoc>,
): Promise<Paginated<TOut>> {
  const [items, total] = await Promise.all([
    model
      .find(filter)
      .sort(sort)
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .populate(populate)
      .lean(),
    model.countDocuments(filter),
  ]);
  return { items: serialize<TOut[]>(items), total, page, pageSize, totalPages: Math.ceil(total / pageSize) };
}

export const emptyPage = <T>(pageSize: number): Paginated<T> => ({
  items: [],
  total: 0,
  page: 1,
  pageSize,
  totalPages: 0,
});
