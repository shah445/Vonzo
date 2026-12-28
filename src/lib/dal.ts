import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "./db";
import { SESSION_COOKIE, verifySessionToken } from "./session-token";

// The access check for everything in the admin panel. Every query in
// src/server/catalog.ts and every server action calls one of these first, so
// a page cannot read or change data without a signed-in admin.

/** Redirects to the login page unless the request carries a valid session. */
export const verifySession = cache(async () => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const session = await verifySessionToken(token);
  if (!session) redirect("/admin/login");
  return session;
});

/** The signed-in admin. Also rejects sessions whose account has been removed. */
export const getCurrentAdmin = cache(async () => {
  const { adminId } = await verifySession();
  const admin = await db.adminUser.findUnique({
    where: { id: adminId },
    select: { id: true, name: true, email: true },
  });
  if (!admin) redirect("/admin/login");
  return admin;
});
