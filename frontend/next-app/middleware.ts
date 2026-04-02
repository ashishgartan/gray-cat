import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";
import { getJwtSecret } from "./lib/jwt";

const SESSION_COOKIE_NAME = "bgc_session";

export async function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;

  // 1. Define public and protected routes
  const isProtectedRoute = path.startsWith("/ai") || path.startsWith("/bmi") || path.startsWith("/email") || path.startsWith("/settings");
  const isProtectedApiRoute = path.startsWith("/api/chat") || path.startsWith("/api/bmi") || path.startsWith("/api/email");
  const isAuthRoute = path.startsWith("/login") || path.startsWith("/verify");

  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;

  // 2. Verify token if it exists
  let payload = null;
  if (token) {
    try {
      const { payload: verified } = await jwtVerify(token, getJwtSecret());

      payload = verified;
    } catch (e) {
      // Invalid token
    }
  }

  // 3. Handle redirects and blocks
  if ((isProtectedRoute || isProtectedApiRoute) && !payload) {
    if (isProtectedApiRoute) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.redirect(new URL("/login", req.url));
  }

  if (isAuthRoute && payload) {
    return NextResponse.redirect(new URL("/ai", req.url));
  }

  return NextResponse.next();
}

// See "Matching Paths" below to learn more
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
