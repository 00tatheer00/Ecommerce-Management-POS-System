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

**Phase 2 (done): admin panel** at `/admin`:

- Dashboard: revenue, orders, average order value, customers (7 / 30 days vs previous period), daily revenue chart (online vs POS), sales by channel and category, recent orders, top products, low stock
- Orders: status tabs, search, channel filter, pagination; order page with status steps, items, customer and address
- Products: list with search and filters, add / edit / delete, images, pricing, stock, SKU, barcode, labels
- Inventory: stock adjust (+/−) shared by online store and POS
- Customers and store settings

**Phase 3 (in progress): Supabase.** Products, orders, customers, stock and settings live in Supabase.
The storefront reads a cached catalog that admin saves invalidate at once; checkout places COD orders through
`place_order()`, which checks prices and deducts stock atomically. Until the database is set up, the storefront
falls back to `src/lib/catalog.json` and the admin panel shows a "Database not connected" notice.

Set up the database once:

1. Supabase → SQL Editor → paste and run `supabase/migrations/0001_init.sql`.
2. Copy `.env.example` to `.env.local` and fill in `SUPABASE_URL` and `SUPABASE_SECRET_KEY`.
3. `npm run db:seed` (adds categories, the 37 products, settings and sample orders).

**Phase 4 (done): POS** at `/pos`: barcode scanning, discounts, cash/card with change, 80mm FBR-style receipts.

**Phase 5 (done): PWA.** Two installable apps: the store (`public/manifest.webmanifest`) and the staff
POS & Admin app (`public/pos.webmanifest`). `public/sw.js` caches build assets and product photos, keeps
visited store pages available offline, and shows `public/offline.html` otherwise. Admin, POS and checkout
are never cached.

**Next:** Supabase Auth (admin/cashier roles).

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
    admin/        admin panel
    checkout/     distraction-free checkout layout
  components/     layout, home, product, collection, cart, checkout, ui
  lib/            types, mock data, price formatting
  store/cart.ts   Zustand cart (persisted)
```

Product photos move to Supabase Storage in the next phase.
