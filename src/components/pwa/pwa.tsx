"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Download, Share, SquarePlus, WifiOff, X } from "lucide-react";
import clsx from "clsx";

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

// The browser fires beforeinstallprompt once, often before React mounts, so keep it in a module-level store.
let deferred: InstallEvent | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferred = e as InstallEvent;
    emit();
  });
  window.addEventListener("appinstalled", () => {
    deferred = null;
    emit();
  });
}
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};

const isStandalone = () =>
  window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
const isIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent) && !/crios|fxios/i.test(navigator.userAgent);

/** "prompt": the browser can install it; "ios": show Add to Home Screen steps; null: nothing to offer. */
function useInstall() {
  return useSyncExternalStore<"prompt" | "ios" | null>(
    subscribe,
    () => (isStandalone() ? null : deferred ? "prompt" : isIos() ? "ios" : null),
    () => null,
  );
}

async function install() {
  if (!deferred) return;
  await deferred.prompt();
  await deferred.userChoice;
  deferred = null;
  emit();
}

/** Registers the service worker (production only, so dev reloads stay fresh). */
export function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {});
  }, []);
  return null;
}

const DISMISS_KEY = "voltix-install-dismissed";
const dismissedRecently = () => Date.now() - Number(localStorage.getItem(DISMISS_KEY) ?? 0) < 7 * 86400000;

/** Small "Install the app" card for shoppers (bottom of the screen, dismissible for a week). */
export function InstallBanner() {
  const mode = useInstall();
  const [hidden, setHidden] = useState(true);
  const [showIosSteps, setShowIosSteps] = useState(false);

  useEffect(() => {
    // Wait a little so it doesn't greet people the moment the page opens.
    const t = setTimeout(() => setHidden(dismissedRecently()), 4000);
    return () => clearTimeout(t);
  }, []);

  if (!mode || hidden) return null;
  const close = () => {
    localStorage.setItem(DISMISS_KEY, String(Date.now()));
    setHidden(true);
  };

  return (
    <div className="fixed inset-x-3 bottom-3 z-40 mx-auto max-w-md animate-fade-up rounded-2xl bg-ink p-4 text-white shadow-2xl sm:left-auto sm:right-5 sm:mx-0">
      <div className="flex items-start gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icons/store-192.png" alt="" className="h-12 w-12 rounded-xl" />
        <div className="min-w-0 flex-1">
          <p className="font-bold">Get the Voltix app</p>
          <p className="mt-0.5 text-sm text-white/60">Faster shopping, one tap from your home screen. No app store needed.</p>
        </div>
        <button type="button" onClick={close} className="-mr-1 -mt-1 grid h-8 w-8 place-items-center rounded-full text-white/60 hover:bg-white/10" aria-label="Dismiss">
          <X className="h-4 w-4" />
        </button>
      </div>
      {mode === "ios" && showIosSteps ? (
        <ol className="mt-3 space-y-1.5 rounded-xl bg-white/10 p-3 text-sm">
          <li className="flex items-center gap-2">1. Tap <Share className="h-4 w-4" /> <b>Share</b> in Safari</li>
          <li className="flex items-center gap-2">2. Choose <SquarePlus className="h-4 w-4" /> <b>Add to Home Screen</b></li>
        </ol>
      ) : (
        <button
          type="button"
          onClick={() => (mode === "prompt" ? install() : setShowIosSteps(true))}
          className="btn btn-lime mt-3 h-11 w-full text-sm"
        >
          <Download className="h-4 w-4" /> Install app
        </button>
      )}
    </div>
  );
}

/** Compact install button (POS header, footer). Renders nothing when the app can't be installed. */
export function InstallButton({ className, label = "Install app" }: { className?: string; label?: string }) {
  const mode = useInstall();
  const [steps, setSteps] = useState(false);
  if (!mode) return null;
  return (
    <span className="relative">
      <button type="button" onClick={() => (mode === "prompt" ? install() : setSteps((s) => !s))} className={className}>
        <Download className="h-4 w-4" /> {label}
      </button>
      {steps && (
        <span className="absolute right-0 top-full z-50 mt-2 w-60 rounded-xl bg-white p-3 text-left text-xs text-ink shadow-xl">
          In Safari tap <b>Share</b>, then <b>Add to Home Screen</b>.
        </span>
      )}
    </span>
  );
}

const subscribeOnline = (cb: () => void) => {
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => {
    window.removeEventListener("online", cb);
    window.removeEventListener("offline", cb);
  };
};

export function useOnline() {
  return useSyncExternalStore(subscribeOnline, () => navigator.onLine, () => true);
}

/** Red bar shown while the device has no connection. */
export function OfflineBar({ message, className }: { message: string; className?: string }) {
  const online = useOnline();
  if (online) return null;
  return (
    <div role="status" className={clsx("flex items-center justify-center gap-2 bg-sale px-4 py-2 text-sm font-semibold text-white", className)}>
      <WifiOff className="h-4 w-4" /> {message}
    </div>
  );
}
