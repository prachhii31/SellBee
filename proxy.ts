import { NextResponse, type NextRequest } from "next/server";
import { AUTH_COOKIE } from "@/config/constants";

/**
 * Optimistic auth check: bounce signed-out visitors away from account pages
 * before rendering. The real check (JWT verification) happens in every
 * route handler and server component that touches private data.
 */
export function proxy(request: NextRequest) {
  if (!request.cookies.has(AUTH_COOKIE)) {
    const login = new URL(request.nextUrl.pathname.startsWith("/admin") ? "/admin-login" : "/login", request.url);
    login.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(login);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/account", "/my-ads/:path*", "/wishlist", "/profile", "/ads/:id/edit", "/admin/:path*"],
};
