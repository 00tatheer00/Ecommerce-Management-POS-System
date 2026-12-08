/**
 * Temporary admin login (before Supabase Auth).
 * Credentials come from env vars when set (ADMIN_EMAIL / ADMIN_PASSWORD on Vercel), otherwise these defaults.
 * Replace with Supabase Auth + roles in the next phase.
 */
export const ADMIN_COOKIE = "voltix_admin";

export const adminCredentials = () => ({
  email: process.env.ADMIN_EMAIL ?? "admin@voltix.pk",
  password: process.env.ADMIN_PASSWORD ?? "Voltix@2026",
});

/** Session token = SHA-256 of the credentials, so it can't be forged without knowing them. */
export async function adminToken() {
  const { email, password } = adminCredentials();
  const data = new TextEncoder().encode(`${email.toLowerCase()}:${password}:voltix-admin-v1`);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("");
}
