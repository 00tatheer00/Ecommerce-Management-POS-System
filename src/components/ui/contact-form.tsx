"use client";

import { useState } from "react";
import { CircleCheck } from "lucide-react";

export function ContactForm() {
  const [sent, setSent] = useState(false);

  if (sent) {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-neutral-200 p-8">
        <CircleCheck className="h-6 w-6 text-emerald-500" /> Thanks! We&apos;ll get back to you soon.
      </div>
    );
  }

  return (
    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
      <div className="grid gap-4 sm:grid-cols-2">
        <input className="field" name="name" placeholder="Name" aria-label="Name" required />
        <input className="field" name="email" type="email" placeholder="Email" aria-label="Email" required />
      </div>
      <input className="field" name="phone" type="tel" placeholder="Phone number" aria-label="Phone number" />
      <textarea className="field h-auto py-3" name="message" rows={6} placeholder="Message" aria-label="Message" required />
      <button type="submit" className="btn btn-dark">Send message</button>
    </form>
  );
}
