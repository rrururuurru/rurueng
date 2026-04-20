import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { GUEST_MODE_COOKIE_NAME, SESSION_COOKIE_NAME } from "@/lib/access-constants";

const PUBLIC_PATHS = ["/welcome", "/sign-in", "/sign-up"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname === "/favicon.ico"
  ) {
    return NextResponse.next();
  }

  const hasSession = Boolean(request.cookies.get(SESSION_COOKIE_NAME)?.value);
  const guestMode = request.cookies.get(GUEST_MODE_COOKIE_NAME)?.value === "1";
  const allowedWithoutChoice = PUBLIC_PATHS.some((path) => pathname.startsWith(path));

  if (!hasSession && !guestMode && !allowedWithoutChoice) {
    const url = request.nextUrl.clone();
    url.pathname = "/welcome";
    return NextResponse.redirect(url);
  }

  if ((hasSession || guestMode) && pathname === "/welcome") {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    return NextResponse.redirect(url);
  }

  if (!hasSession && pathname.startsWith("/profile")) {
    const url = request.nextUrl.clone();
    url.pathname = "/sign-in";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/:path*"]
};
