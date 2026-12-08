import { seedProducts as products } from "../data";
import type { Customer, Order, OrderStatus } from "./types";

/**
 * Sample orders and customers so the admin panel has something to show before Supabase is connected.
 * Generated from a fixed seed and a fixed "today", so every render produces the same data.
 */
export const TODAY = new Date("2026-12-08T18:00:00+05:00");

function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

const names = [
  "Ayesha Khan", "Hamza Raza", "Sana Malik", "Bilal Ahmed", "Fatima Noor", "Usman Tariq", "Zainab Ali", "Ali Hassan",
  "Maryam Iqbal", "Ahmed Butt", "Hira Shah", "Omer Farooq", "Mahnoor Javed", "Saad Qureshi", "Iqra Saleem", "Danish Mirza",
  "Areeba Aslam", "Fahad Chaudhry", "Noor Fatima", "Hassan Sheikh", "Komal Rehman", "Talha Anwar", "Rabia Yousaf", "Waleed Akhtar",
];
const cities = ["Lahore", "Karachi", "Islamabad", "Rawalpindi", "Faisalabad", "Multan", "Peshawar", "Sialkot"];
const streets = ["Main Boulevard, Gulberg", "Block 5, Clifton", "F-7 Markaz", "Satellite Town", "D Ground", "Cantt", "University Town", "Defence Road"];

const rand = rng(20261208);
const pick = <T,>(arr: T[]) => arr[Math.floor(rand() * arr.length)];

export const customers: Customer[] = names.map((name, i) => ({
  id: `c${i + 1}`,
  name,
  email: `${name.toLowerCase().replace(/\s+/g, ".")}@example.com`,
  phone: `03${String(Math.floor(rand() * 1e9)).padStart(9, "0")}`,
  city: cities[i % cities.length],
}));

// Cheaper products sell more often: weight by inverse price.
const weighted = products.flatMap((p) => Array(Math.max(1, Math.round(150000 / Math.max(p.price, 20000)))).fill(p));

function statusFor(daysAgo: number, r: number): OrderStatus {
  if (r < 0.05) return "cancelled";
  if (daysAgo <= 1) return r < 0.6 ? "pending" : "confirmed";
  if (daysAgo <= 3) return r < 0.3 ? "confirmed" : "shipped";
  if (daysAgo <= 5) return r < 0.4 ? "shipped" : "delivered";
  return "delivered";
}

function generateOrders(): Order[] {
  const orders: Order[] = [];
  let n = 1000;
  for (let daysAgo = 59; daysAgo >= 0; daysAgo--) {
    // Gentle upward trend plus weekend bumps.
    const day = new Date(TODAY.getTime() - daysAgo * 86400000);
    const weekend = day.getUTCDay() === 0 || day.getUTCDay() === 6;
    const count = Math.round(2 + rand() * 3 + (60 - daysAgo) / 22 + (weekend ? 2 : 0));
    for (let k = 0; k < count; k++) {
      const pos = rand() < 0.35;
      const created = new Date(day);
      // UTC so server and browser generate identical data (06:00–16:00 UTC = 11am–9pm in Pakistan).
      created.setUTCHours(6 + Math.floor(rand() * 10), Math.floor(rand() * 60));
      if (created > TODAY) created.setTime(TODAY.getTime() - Math.floor(rand() * 5) * 3600000);
      const lines = 1 + (rand() < 0.3 ? 1 : 0) + (rand() < 0.1 ? 1 : 0);
      const items = Array.from({ length: lines }, () => {
        const p = pick(weighted);
        return { productId: p.id, title: p.title, image: p.images[0], option: p.options?.values[0].label, price: p.price, quantity: rand() < 0.85 ? 1 : 2 };
      });
      const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
      const shipping = pos || subtotal >= 10000 ? 0 : 250;
      const customer = pos && rand() < 0.6 ? null : pick(customers);
      n += 1;
      orders.push({
        id: `o${n}`,
        number: `${pos ? "POS" : "VX"}-${n}`,
        createdAt: created.toISOString(),
        channel: pos ? "pos" : "online",
        status: pos ? (rand() < 0.03 ? "cancelled" : "completed") : statusFor(daysAgo, rand()),
        payment: pos ? (rand() < 0.55 ? "cash" : "card") : "cod",
        customerId: customer?.id ?? null,
        address: pos || !customer ? undefined : `${Math.floor(rand() * 200) + 1}, ${pick(streets)}, ${customer.city}`,
        items,
        subtotal,
        discount: 0,
        shipping,
        total: subtotal + shipping,
      });
    }
  }
  return orders.reverse(); // newest first
}

export const seedOrders = generateOrders();
