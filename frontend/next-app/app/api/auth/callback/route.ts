import { NextRequest, NextResponse } from "next/server";
import { verifyToken, createToken, SESSION_EXPIRY, SESSION_COOKIE_NAME } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const token = searchParams.get("token");

  if (!token) {
    return NextResponse.redirect(new URL("/login?error=missing_token", req.url));
  }

  // 1. Verify the Magic Link token (one-time use)
  const payload = await verifyToken(token, true);
  if (!payload || !payload.email) {
    return NextResponse.redirect(new URL("/login?error=invalid_token", req.url));
  }

  // 2. Create a long-lived session token (7 days)
  const sessionToken = await createToken({ email: payload.email }, SESSION_EXPIRY);

  // 3. Set the session cookie and redirect to the dashboard
  const response = NextResponse.redirect(new URL("/ai", req.url));
  
  response.cookies.set(SESSION_COOKIE_NAME, sessionToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });

  return response;
}
