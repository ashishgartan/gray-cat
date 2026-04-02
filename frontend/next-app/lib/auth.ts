import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { getJwtSecret } from "./jwt";

export const SESSION_COOKIE_NAME = "bgc_session";
export const MAGIC_LINK_EXPIRY = "15m";
export const SESSION_EXPIRY = "7d";

export type SessionPayload = {
  email: string;
  iat: number;
  exp: number;
  jti?: string;
};

/**
 * Track used JWT ID (jti) to prevent magic link reuse.
 * In a real production app with multiple instances, use Redis or a DB.
 */
const usedTokens = new Set<string>();

type CreateTokenPayload = {
  email: string;
};

/**
 * Creates a signed JWT token.
 */
export async function createToken(payload: CreateTokenPayload, expiry: string = SESSION_EXPIRY) {
  const jti = crypto.randomUUID();
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setJti(jti)
    .setIssuedAt()
    .setExpirationTime(expiry)
    .sign(getJwtSecret());
}

/**
 * Verifies a signed JWT token and prevents replay attacks.
 */
export async function verifyToken(token: string, preventReuse: boolean = false) {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());


    if (preventReuse) {
      const jti = payload.jti as string | undefined;
      if (jti) {
        if (usedTokens.has(jti)) {
          throw new Error("Token has already been used");
        }
        usedTokens.add(jti);
        setTimeout(() => usedTokens.delete(jti), 15 * 60 * 1000);
      }
    }

    return payload as SessionPayload;
  } catch {
    return null;
  }
}

/**
 * Gets the current session from cookies.
 */
export async function getSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return await verifyToken(token);
}

/**
 * Updates or sets the session cookie.
 */
export async function setSessionCookie(token: string) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
}

/**
 * Clears the session cookie.
 */
export async function logout() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}
