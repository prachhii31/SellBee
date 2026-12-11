import "server-only";
import type { NextRequest } from "next/server";
import type { z } from "zod";
import { HttpError, handleError, ok } from "./response";
import { getSessionUserId } from "./session";

type Options<TBody, TQuery, TAuth extends boolean> = {
  /** Require a signed-in user (401 otherwise). */
  auth?: TAuth;
  /** Zod schema for the JSON body. */
  body?: z.ZodType<TBody>;
  /** Zod schema for the URL query string. */
  query?: z.ZodType<TQuery>;
  /** HTTP status for a successful response (default 200). */
  status?: number;
};

type HandlerArgs<TBody, TQuery, TAuth extends boolean> = {
  req: NextRequest;
  params: Record<string, string>;
  body: TBody;
  query: TQuery;
  userId: TAuth extends true ? string : string | null;
};

/**
 * Wraps a route handler with the boilerplate every endpoint needs:
 * auth check, body/query validation, `{ success, data }` responses and error mapping.
 *
 * @example
 * export const POST = apiHandler(
 *   { auth: true, body: createAdSchema, status: 201 },
 *   ({ userId, body }) => createAd(userId, body),
 * );
 *
 * Return any value to send it as `data`, return a `Response` to send it as-is,
 * or throw `HttpError` for a specific status.
 */
export function apiHandler<TBody = undefined, TQuery = undefined, TAuth extends boolean = false>(
  options: Options<TBody, TQuery, TAuth>,
  handler: (args: HandlerArgs<TBody, TQuery, TAuth>) => unknown | Promise<unknown>,
) {
  return async (req: NextRequest, ctx: { params: Promise<Record<string, string>> }) => {
    try {
      const userId = await getSessionUserId();
      if (options.auth && !userId) throw new HttpError(401, "Please log in to continue");

      const body = options.body ? options.body.parse(await req.json().catch(() => ({}))) : (undefined as TBody);
      const query = options.query
        ? options.query.parse(Object.fromEntries(req.nextUrl.searchParams))
        : (undefined as TQuery);

      const result = await handler({
        req,
        params: await ctx.params,
        body,
        query,
        userId: userId as HandlerArgs<TBody, TQuery, TAuth>["userId"],
      });
      return result instanceof Response ? result : ok(result ?? null, options.status);
    } catch (err) {
      return handleError(err);
    }
  };
}
