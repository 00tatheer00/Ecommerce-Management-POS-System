const brands = ["Nova", "Aura", "Pulse", "Zenith", "Arc", "Lumen", "Boom", "Beam"];

export function BrandStrip() {
  return (
    <section className="container-page mt-24">
      <p className="text-center text-xs font-medium uppercase tracking-[0.22em] text-neutral-500">Official partner of</p>
      <ul className="mt-6 grid grid-cols-4 items-center gap-y-6 md:grid-cols-8">
        {brands.map((b) => (
          <li key={b} className="text-center text-xl font-bold tracking-tight text-neutral-300 transition hover:text-ink md:text-2xl">
            {b}
          </li>
        ))}
      </ul>
    </section>
  );
}
