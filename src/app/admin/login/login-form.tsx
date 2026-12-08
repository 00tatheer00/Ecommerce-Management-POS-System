"use client";

import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { login } from "./actions";

export function LoginForm() {
  const next = useSearchParams().get("next") ?? "/admin";
  const [state, action, pending] = useActionState(login, undefined);

  return (
    <form action={action} className="mt-8 space-y-4">
      <input type="hidden" name="next" value={next} />
      <label className="block text-sm">
        <span className="mb-1.5 block font-semibold">Email</span>
        <input name="email" type="email" autoComplete="username" required className="field" placeholder="admin@voltix.pk" />
      </label>
      <label className="block text-sm">
        <span className="mb-1.5 block font-semibold">Password</span>
        <input name="password" type="password" autoComplete="current-password" required className="field" />
      </label>
      {state?.error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{state.error}</p>}
      <button type="submit" disabled={pending} className="btn btn-dark w-full">{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
