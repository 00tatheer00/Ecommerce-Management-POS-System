"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, adminCredentials, adminToken } from "@/lib/admin/auth";

export async function login(_prev: { error?: string } | undefined, formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const creds = adminCredentials();

  if (email !== creds.email.toLowerCase() || password !== creds.password) {
    return { error: "Wrong email or password." };
  }

  (await cookies()).set(ADMIN_COOKIE, await adminToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  const next = String(formData.get("next") ?? "");
  redirect((next.startsWith("/admin") && !next.startsWith("/admin/login")) || next === "/pos" ? next : "/admin");
}

export async function logout() {
  (await cookies()).delete(ADMIN_COOKIE);
  redirect("/admin/login");
}
