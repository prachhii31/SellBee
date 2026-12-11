import "server-only";
import { NextResponse } from "next/server";
import { ZodError } from "zod";

export type ApiSuccess<T> = { success: true; data: T };
export type ApiFailure = { success: false; error: string; details?: unknown };

/** Throw from services to return a specific HTTP status from route handlers. */
export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export function ok<T>(data: T, status = 200) {
  return NextResponse.json<ApiSuccess<T>>({ success: true, data }, { status });
}

export function fail(error: string, status = 400, details?: unknown) {
  return NextResponse.json<ApiFailure>({ success: false, error, details }, { status });
}

/** Maps any thrown error to a consistent JSON response. */
export function handleError(err: unknown) {
  if (err instanceof HttpError) return fail(err.message, err.status);
  if (err instanceof ZodError) {
    return fail(err.issues[0]?.message ?? "Invalid input", 422, err.flatten().fieldErrors);
  }
  console.error(err);
  return fail("Something went wrong", 500);
}
