// Zedem Bazaar: Cloudflare Pages worker (advanced mode).
//   POST /api/checkout  → creates a Stripe hosted Checkout Session (address first + live Shippo quotes)
//   everything else     → the static site
//
// Cloudflare Pages → your project → Settings → Variables and Secrets:
//   STRIPE_SECRET_KEY       required. sk_test_… while testing, sk_live_… when live
//   SHIPPO_API_KEY          shippo_test_… / shippo_live_…
//   SHIP_FROM_STREET, SHIP_FROM_CITY, SHIP_FROM_PROVINCE, SHIP_FROM_POSTAL, SHIP_FROM_PHONE, SHIP_FROM_EMAIL
//   SHIPPING_HANDLING_CENTS optional, added to every shipping quote
//   STRIPE_AUTOMATIC_TAX    optional. "true" once Stripe Tax is set up
//
// Prices are read from /products.js (the JSON between /*DATA*/ and /*END*/), the same file the shop uses,
// so the price a customer sees is always the price they're charged.

const PLAQUE_COLORS = ["Royal blue", "Truck red", "Saffron", "Emerald"];

const json = (status, body) => new Response(JSON.stringify(body), {
  status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" }
});
const clean = (v, n = 100) => String(v == null ? "" : v).replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, n);

/* ---------- catalogue (cached per isolate) ---------- */
let catalogue = null;
async function loadCatalogue(env, request) {
  if (catalogue) return catalogue;
  const r = await env.ASSETS.fetch(new Request(new URL("/products.js", request.url)));
  if (!r.ok) throw new Error(`products.js returned ${r.status}`);
  const src = await r.text();
  const a = src.indexOf("/*DATA*/"), b = src.indexOf("/*END*/");
  if (a < 0 || b < 0) throw new Error("products.js is missing the /*DATA*/ … /*END*/ markers");
  const { products, shop } = JSON.parse(src.slice(a + 8, b));
  const sale = shop.sale && shop.sale.on && shop.sale.percent > 0 && shop.sale.percent < 100 ? shop.sale : null;
  catalogue = {
    shop, sale,
    byId: Object.fromEntries(products.map(p => [p.id, p])),
    now: p => sale ? Math.round(p.price * (100 - sale.percent) / 100) : p.price,
    zoneFor: c => (shop.shipping || []).find(z => z.countries.includes(String(c || "").toUpperCase()))
  };
  return catalogue;
}

/* ---------- shipping quotes (Shippo, with zone-rate fallback) ---------- */
// Everything in one box: total weight + packaging, largest footprint, stacked height.
function parcelFor(cart, C) {
  const P = C.shop.parcels || {};
  let kg = 0.15, L = 0, W = 0, H = 0;
  for (const { id, qty } of cart) {
    const p = C.byId[id]; if (!p) continue;
    const s = p.parcel || P[p.cat] || P.default || { kg: 0.4, l: 20, w: 15, h: 15 };
    kg += s.kg * qty; L = Math.max(L, s.l); W = Math.max(W, s.w); H += s.h * qty;
  }
  H = Math.min(Math.max(H, 5), 100);
  return { length: String(L || 20), width: String(W || 15), height: String(H), distance_unit: "cm", weight: kg.toFixed(2), mass_unit: "kg" };
}

async function quote(cart, to, env, C) {
  const zone = C.zoneFor(to.country);
  const fallback = [{ name: `Shipping to ${zone.label}`, cents: zone.price, days: null }];
  if (!env.SHIPPO_API_KEY || !env.SHIP_FROM_STREET || !env.SHIP_FROM_CITY || !env.SHIP_FROM_POSTAL) return fallback;

  const CUR = C.shop.currency.toUpperCase();
  const toCents = r => {
    if ((r.currency_local || "").toUpperCase() === CUR && r.amount_local) return Math.round(parseFloat(r.amount_local) * 100);
    if ((r.currency || "").toUpperCase() === CUR && r.amount) return Math.round(parseFloat(r.amount) * 100);
    return null;
  };
  const body = {
    address_from: { name: "Zedem Bazaar", street1: env.SHIP_FROM_STREET, city: env.SHIP_FROM_CITY, state: env.SHIP_FROM_PROVINCE || "ON",
      zip: env.SHIP_FROM_POSTAL, country: "CA", phone: env.SHIP_FROM_PHONE || "", email: env.SHIP_FROM_EMAIL || "" },
    address_to: { name: to.name || "Customer", street1: to.line1 || "", street2: to.line2 || "", city: to.city || "",
      state: to.state || "", zip: to.postal_code || "", country: to.country, phone: to.phone || "", email: to.email || "" },
    parcels: [parcelFor(cart, C)],
    async: false
  };
  const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 8000);
  try {
    const r = await fetch("https://api.goshippo.com/shipments/", {
      method: "POST", signal: ctrl.signal,
      headers: { Authorization: `ShippoToken ${env.SHIPPO_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    const d = await r.json();
    if (!r.ok) { console.error("Shippo error:", JSON.stringify(d).slice(0, 500)); return fallback; }
    console.log("Shippo returned", (d.rates || []).length, "rates from:", [...new Set((d.rates || []).map(x => x.provider))].join(", ") || "none", "|", (d.messages || []).map(m => m.text).join(" | "));
    const handling = Math.max(0, parseInt(env.SHIPPING_HANDLING_CENTS || "0", 10) || 0);
    const rates = (d.rates || []).map(x => ({
      cents: toCents(x), days: x.estimated_days, provider: x.provider || "",
      name: `${x.provider || ""} ${(x.servicelevel && x.servicelevel.name) || ""}`.trim()
    })).filter(x => x.cents != null && x.cents > 0).map(x => ({ ...x, cents: x.cents + handling }));
    if (!rates.length) return fallback;
    // Each carrier's cheapest service, plus the overall fastest. Up to 5, cheapest first.
    const byCarrier = {};
    for (const x of rates) if (!byCarrier[x.provider] || x.cents < byCarrier[x.provider].cents) byCarrier[x.provider] = x;
    const picks = Object.values(byCarrier);
    const fastest = rates.filter(x => x.days).sort((p, q) => p.days - q.days || p.cents - q.cents)[0];
    if (fastest && !picks.includes(fastest)) picks.push(fastest);
    return picks.sort((p, q) => p.cents - q.cents).slice(0, 5);
  } catch (err) {
    console.error("Shippo request failed:", err && err.message);
    return fallback;
  } finally { clearTimeout(t); }
}

/* ---------- POST /api/checkout ---------- */
async function checkout(request, env) {
  if (request.method !== "POST") return json(405, { error: "Method not allowed" });
  const key = env.STRIPE_SECRET_KEY;
  if (!key) return json(500, { error: "Checkout isn't set up yet: the Stripe key is missing." });
  const TAX = env.STRIPE_AUTOMATIC_TAX === "true";

  let C;
  try { C = await loadCatalogue(env, request); }
  catch (e) { console.error("Catalogue error:", e && e.message); return json(500, { error: "Checkout isn't available right now. Please try again." }); }

  let items, a;
  try { ({ items, address: a } = await request.json()); } catch { return json(400, { error: "Bad request" }); }
  if (!Array.isArray(items) || !items.length || items.length > 30) return json(400, { error: "Your cart is empty." });
  a = a || {};
  const to = {
    name: clean(a.name, 80), email: clean(a.email, 120), phone: clean(a.phone, 30),
    line1: clean(a.line1), line2: clean(a.line2), city: clean(a.city, 60),
    state: clean(a.state, 40), postal_code: clean(a.postal_code, 20).toUpperCase(), country: clean(a.country, 2).toUpperCase()
  };
  if (!to.name || !to.line1 || !to.city || !to.postal_code || !to.country) return json(400, { error: "Please fill in your full shipping address." });
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to.email)) return json(400, { error: "Please enter a valid email address." });
  if (!C.zoneFor(to.country)) return json(400, { error: "Sorry, we don't ship to that country yet." });

  const f = new URLSearchParams();
  const cart = [];
  let n = 0;
  for (const it of items) {
    const p = C.byId[it && it.id];
    const qty = Math.floor(Number(it && it.qty));
    if (!p || !(qty >= 1 && qty <= 20)) return json(400, { error: "Something in your cart is no longer available. Please refresh." });
    cart.push({ id: p.id, qty });
    let name = p.name, desc = p.size;
    if (p.plate) {
      const text = String(it.text || "").toUpperCase().trim().replace(/\s+/g, " ");
      if (!/^[A-Z0-9][A-Z0-9 -]{0,7}$/.test(text)) return json(400, { error: "Please check your plate text (up to 8 letters or numbers)." });
      const country = (C.shop.plates || {})[it.country];
      if (!country) return json(400, { error: "Please choose a country for your number plate." });
      const region = country.regions && Object.keys(country.regions).length ? country.regions[it.region] : "";
      if (region === undefined) return json(400, { error: "Please choose a province or state for your number plate." });
      name = `${p.name}: "${text}"`;
      desc = `${region ? region + ", " : ""}${country.label} style`;
      f.append(`line_items[${n}][price_data][product_data][metadata][plate_text]`, text);
      f.append(`line_items[${n}][price_data][product_data][metadata][plate_country]`, it.country);
      if (region) f.append(`line_items[${n}][price_data][product_data][metadata][plate_region]`, region);
    } else if (p.custom) {
      const text = String(it.text || "").trim().replace(/\s+/g, " ");
      if (!text || text.length > 18 || /[<>{}]/.test(text)) return json(400, { error: "Please check the name on your plaque (up to 18 characters)." });
      const color = PLAQUE_COLORS.includes(it.color) ? it.color : PLAQUE_COLORS[0];
      name = `${p.name}: "${text}"`;
      desc = `Background: ${color}`;
      f.append(`line_items[${n}][price_data][product_data][metadata][plaque_text]`, text);
      f.append(`line_items[${n}][price_data][product_data][metadata][plaque_color]`, color);
    }
    if (C.sale) desc = `${desc} · ${C.sale.label} ${C.sale.percent}% off`;
    f.append(`line_items[${n}][price_data][currency]`, C.shop.currency);
    f.append(`line_items[${n}][price_data][unit_amount]`, String(C.now(p)));
    f.append(`line_items[${n}][price_data][product_data][name]`, name);
    f.append(`line_items[${n}][price_data][product_data][description]`, desc);
    f.append(`line_items[${n}][price_data][product_data][metadata][product_id]`, p.id);
    if (TAX) f.append(`line_items[${n}][price_data][tax_behavior]`, "exclusive");
    f.append(`line_items[${n}][quantity]`, String(qty));
    n++;
  }

  const stripe = async (path, params) => {
    const r = await fetch(`https://api.stripe.com/v1/${path}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/x-www-form-urlencoded" },
      body: params.toString()
    });
    const d = await r.json();
    if (!r.ok) throw new Error((d.error && d.error.message) || "Stripe error");
    return d;
  };

  try {
    const options = await quote(cart, to, env, C);

    // A Stripe customer carrying the address, so Stripe's page opens with it filled in.
    const c = new URLSearchParams({ name: to.name, email: to.email });
    if (to.phone) c.append("phone", to.phone);
    c.append("shipping[name]", to.name);
    if (to.phone) c.append("shipping[phone]", to.phone);
    for (const [k, v] of Object.entries({ line1: to.line1, line2: to.line2, city: to.city, state: to.state, postal_code: to.postal_code, country: to.country }))
      if (v) c.append(`shipping[address][${k}]`, v);
    c.append("metadata[shop]", "zedem-bazaar");
    const customer = await stripe("customers", c);

    const site = new URL(request.url).origin;
    f.append("mode", "payment");
    f.append("customer", customer.id);
    f.append("customer_update[shipping]", "auto");
    f.append("customer_update[name]", "auto");
    f.append("success_url", `${site}/success?session_id={CHECKOUT_SESSION_ID}`);
    f.append("cancel_url", `${site}/checkout`);
    f.append("shipping_address_collection[allowed_countries][]", to.country);
    f.append("phone_number_collection[enabled]", "true");
    f.append("metadata[shop]", "zedem-bazaar");
    f.append("metadata[cart]", cart.map(x => `${x.id}:${x.qty}`).join(",").slice(0, 500));
    options.forEach((o, i) => {
      const k = `shipping_options[${i}][shipping_rate_data]`;
      f.append(`${k}[type]`, "fixed_amount");
      f.append(`${k}[display_name]`, o.name.slice(0, 100));
      f.append(`${k}[fixed_amount][amount]`, String(o.cents));
      f.append(`${k}[fixed_amount][currency]`, C.shop.currency);
      if (o.days) {
        f.append(`${k}[delivery_estimate][minimum][unit]`, "business_day");
        f.append(`${k}[delivery_estimate][minimum][value]`, String(o.days));
        f.append(`${k}[delivery_estimate][maximum][unit]`, "business_day");
        f.append(`${k}[delivery_estimate][maximum][value]`, String(o.days + 2));
      }
      if (TAX) f.append(`${k}[tax_behavior]`, "exclusive");
    });
    if (TAX) f.append("automatic_tax[enabled]", "true");

    const session = await stripe("checkout/sessions", f);
    return json(200, { url: session.url });
  } catch (e) {
    console.error("Checkout error:", e && e.message);
    return json(502, { error: "We couldn't start checkout. Please check your address and try again." });
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/checkout") return checkout(request, env);
    if (url.pathname.startsWith("/api/")) return json(404, { error: "Not found" });
    return env.ASSETS.fetch(request);
  }
};
