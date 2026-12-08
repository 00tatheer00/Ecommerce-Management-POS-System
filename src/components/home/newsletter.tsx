import { NewsletterForm } from "./newsletter-form";

export function Newsletter() {
  return (
    <section className="container-page mt-24">
      <div className="rounded-3xl bg-neutral-100 px-6 py-14 text-center md:py-20">
        <h2 className="section-title">Get Rs. 500 off your first order</h2>
        <p className="mx-auto mt-3 max-w-md text-neutral-600">
          Join our list for new drops, restock alerts and members-only deals. No spam, ever.
        </p>
        <div className="mx-auto mt-8 max-w-md">
          <NewsletterForm />
        </div>
      </div>
    </section>
  );
}
