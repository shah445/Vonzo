import { SignJWT, jwtVerify } from "jose";

// Signing and checking the admin session token. Kept free of Next.js imports
// so both the proxy and the server code can use it.

export const SESSION_COOKIE = "admin_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

function getKey(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error(
      "SESSION_SECRET is missing or shorter than 32 characters. Set it in .env (see .env.example).",
    );
  }
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(adminId: string): Promise<string> {
  return new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(adminId)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getKey());
}

/** Returns the admin id when the token is genuine and unexpired, otherwise null. */
export async function verifySessionToken(
  token: string | undefined,
): Promise<{ adminId: string } | null> {
  if (!token) return null;
  const key = getKey();
  try {
    const { payload } = await jwtVerify(token, key, { algorithms: ["HS256"] });
    return typeof payload.sub === "string" ? { adminId: payload.sub } : null;
  } catch {
    return null;
  }
}
