/**
 * Tiny server-side client for Supabase's REST API (PostgREST).
 * Uses the secret key, so it must only ever run on the server: never import this from a client component.
 *
 * Env vars (set them on Vercel):
 *   SUPABASE_URL         https://<project>.supabase.co
 *   SUPABASE_SECRET_KEY  the project's secret key (sb_secret_...) or legacy service_role key
 */

export class DbError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

export function dbConfigured() {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SECRET_KEY);
}

type Options = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  /** PostgREST Prefer header, e.g. "return=representation" or "resolution=merge-duplicates". */
  prefer?: string;
};

export async function db<T = unknown>(path: string, { method = "GET", body, prefer }: Options = {}): Promise<T> {
  if (!dbConfigured()) throw new DbError("Supabase is not configured (SUPABASE_URL / SUPABASE_SECRET_KEY).", 0);
  const key = process.env.SUPABASE_SECRET_KEY!;
  const headers: Record<string, string> = { apikey: key, "Content-Type": "application/json" };
  // Legacy service_role keys are JWTs and also go in Authorization; new sb_secret_ keys must not.
  if (key.startsWith("eyJ")) headers.Authorization = `Bearer ${key}`;
  if (prefer) headers.Prefer = prefer;

  const res = await fetch(`${process.env.SUPABASE_URL}/rest/v1/${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
  });
  const text = await res.text();
  if (!res.ok) {
    let message = text;
    try {
      message = JSON.parse(text).message ?? text;
    } catch {}
    throw new DbError(message || res.statusText, res.status);
  }
  return (text ? JSON.parse(text) : null) as T;
}
