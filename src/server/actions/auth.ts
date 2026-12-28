"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { createSession, deleteSession } from "@/lib/session";
import { loginSchema } from "@/lib/validation";

export type LoginState = { error?: string; email?: string };

// Compared against when the email is unknown, so a wrong email takes as long
// to reject as a wrong password.
let fallbackHash: Promise<string> | undefined;
function getFallbackHash(): Promise<string> {
  fallbackHash ??= bcrypt.hash(crypto.randomUUID(), 12);
  return fallbackHash;
}

export async function login(
  _previous: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const emailField = formData.get("email");
  const email = typeof emailField === "string" ? emailField : "";

  const parsed = loginSchema.safeParse({
    email,
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: "Enter your email and password.", email };
  }

  const admin = await db.adminUser.findUnique({
    where: { email: parsed.data.email },
  });
  const passwordMatches = await bcrypt.compare(
    parsed.data.password,
    admin?.passwordHash ?? (await getFallbackHash()),
  );
  if (!admin || !passwordMatches) {
    return { error: "Incorrect email or password.", email };
  }

  await createSession(admin.id);
  redirect("/admin");
}

export async function logout(): Promise<void> {
  await deleteSession();
  redirect("/admin/login");
}
