# Voltix: Electronics Store + POS (practice project)

A full-stack e-commerce store, admin dashboard and POS system built with **Next.js** and **Supabase**.

## Status

**Phase 1 (done): storefront frontend.** 37 real electronics products (phones, laptops, tablets, audio, accessories) from the free [DummyJSON](https://dummyjson.com) dataset, with all 100 product photos saved in `public/products/`. Catalog in `src/lib/catalog.json`, cart and wishlist saved in localStorage.

- Home: hero, category tiles, trending tabs, deal-of-the-week countdown, reviews, newsletter
- Collections (`/collections/[slug]`): category and smart collections, filters (price, brand, stock), sorting
- Product page: color/option variants, gallery, quantity, add to cart / buy now, specs, reviews summary
- Cart drawer + cart page, free-delivery progress bar, wishlist
- Checkout: Cash on Delivery only, order confirmation
- Search, login/register (UI only), About, Contact + FAQ, 404

**Next phases:** Supabase (schema, auth, products, orders) → admin dashboard → POS (online) → PWA.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Structure

```
src/
  app/
    (store)/      storefront pages (shared header, footer, cart drawer)
    checkout/     distraction-free checkout layout
  components/     layout, home, product, collection, cart, checkout, ui
  lib/            types, mock data, price formatting
  store/cart.ts   Zustand cart (persisted)
```

Product photos move to Supabase Storage in the next phase.
