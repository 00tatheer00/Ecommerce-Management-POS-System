import Link from "next/link";

export default function NotFound() {
  return (
    <main className="container-page flex flex-1 flex-col items-center justify-center py-32 text-center">
      <p className="text-sm font-medium uppercase tracking-[0.22em] text-accent">404</p>
      <h1 className="mt-4 text-4xl font-semibold tracking-tight">Page not found</h1>
      <p className="mt-3 text-neutral-500">The page you&apos;re looking for doesn&apos;t exist or has moved.</p>
      <Link href="/collections/all" className="btn btn-dark mt-8">Continue shopping</Link>
    </main>
  );
}
