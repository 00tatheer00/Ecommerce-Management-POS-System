"use client";

import Link from "next/link";

type Props = {
  title: string;
  subtitle: string;
  fields: { label: string; name: string; type: string; autoComplete?: string }[];
  submit: string;
  footer: { text: string; linkLabel: string; href: string };
  showForgot?: boolean;
};

// UI only for now: Supabase Auth is wired up in the next phase.
export function AuthCard({ title, subtitle, fields, submit, footer, showForgot }: Props) {
  return (
    <div className="container-page flex justify-center py-16">
      <div className="w-full max-w-md">
        <h1 className="text-center text-3xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-2 text-center text-neutral-500">{subtitle}</p>
        <form className="mt-10 space-y-4" onSubmit={(e) => e.preventDefault()}>
          {fields.map((f) => (
            <label key={f.name} className="block text-sm">
              <span className="mb-1.5 block text-neutral-600">{f.label}</span>
              <input className="field" name={f.name} type={f.type} autoComplete={f.autoComplete} required />
            </label>
          ))}
          {showForgot && (
            <div className="text-right">
              <a href="#" className="text-sm underline underline-offset-4">Forgot your password?</a>
            </div>
          )}
          <button type="submit" className="btn btn-dark w-full">{submit}</button>
        </form>
        <p className="mt-8 text-center text-sm text-neutral-500">
          {footer.text}{" "}
          <Link href={footer.href} className="font-medium text-ink underline underline-offset-4">{footer.linkLabel}</Link>
        </p>
      </div>
    </div>
  );
}
