// Zedem Bazaar: Cloudflare Pages worker (advanced mode).
//   POST /api/checkout  → creates a Stripe hosted Checkout Session (address first + live shipping quotes)
//   everything else     → the static site
//
// Cloudflare Pages → your project → Settings → Variables and Secrets:
//   STRIPE_SECRET_KEY       required. sk_test_… while testing, sk_live_… when live
//   CHITCHATS_CLIENT_ID     Chit Chats client ID (the number in your dashboard URLs)
//   CHITCHATS_ACCESS_TOKEN  Chit Chats API access token (Settings → Account → API Access Tokens)  [Secret]
//   CHITCHATS_BASE_URL      optional, e.g. https://staging.chitchats.com for testing
//   (Shippo is used only when Chit Chats isn't set: SHIPPO_API_KEY + SHIP_FROM_STREET/CITY/PROVINCE/POSTAL/PHONE/EMAIL)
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

/* ---------- shipping quotes (Chit Chats or Shippo, with zone-rate fallback) ---------- */
// Everything in one box: total weight + packaging, largest footprint, stacked height.
function parcelFor(cart, C) {
  const P = C.shop.parcels || {};
  let kg = 0.15, L = 0, W = 0, H = 0;
  for (const { id, qty } of cart) {
    const p = C.byId[id]; if (!p) continue;
    const s = p.parcel || P[p.cat] || P.default || { kg: 0.4, l: 20, w: 15, h: 15 };
    kg += s.kg * qty; L = Math.max(L, s.l); W = Math.max(W, s.w); H += s.h * qty;
  }
  return { kg, l: L || 20, w: W || 15, h: Math.min(Math.max(H, 5), 100) };
}

const timed = async (url, init, ms = 9000) => {
  const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), ms);
  try { return await fetch(url, { ...init, signal: ctrl.signal }); } finally { clearTimeout(t); }
};
// "2-9 business days" → {min:2,max:9}; "3 business days" → {min:3,max:3}
const daysFrom = txt => {
  const m = String(txt || "").match(/(\d+)\s*(?:-|–|to)\s*(\d+)/) || String(txt || "").match(/(\d+)/);
  if (!m) return {};
  const min = +m[1], max = +(m[2] || m[1]);
  return min > 0 && max >= min ? { min, max } : {};
};

// Chit Chats: create a draft shipment with postage_type "unknown", read its rates, then delete the draft.
async function chitChatsRates(cart, to, env, C, ctx) {
  const base = `${(env.CHITCHATS_BASE_URL || "https://chitchats.com").replace(/\/+$/, "")}/api/v1/clients/${encodeURIComponent(env.CHITCHATS_CLIENT_ID)}/shipments`;
  const headers = { Authorization: env.CHITCHATS_ACCESS_TOKEN, "Content-Type": "application/json; charset=utf-8" };
  const box = parcelFor(cart, C);
  const items = cart.map(({ id, qty }) => ({ p: C.byId[id], qty })).filter(x => x.p);
  const total = items.reduce((s, x) => s + C.now(x.p) * x.qty, 0) / 100;
  const body = {
    name: to.name, address_1: to.line1, address_2: to.line2 || "", city: to.city,
    province_code: to.state || "", postal_code: to.postal_code, country_code: to.country,
    phone: to.phone || "", email: to.email || "",
    package_contents: "merchandise", description: "3D printed decorative model",
    value: total.toFixed(2), value_currency: "cad",
    package_type: "parcel", size_unit: "cm", size_x: box.l, size_y: box.w, size_z: box.h,
    weight_unit: "g", weight: Math.round(box.kg * 1000),
    postage_type: "unknown", ship_date: "today"
  };
  if (to.country !== "CA" && to.country !== "US")
    body.line_items = items.map(x => ({ quantity: x.qty, description: x.p.name.slice(0, 50), value_amount: (C.now(x.p) / 100).toFixed(2), currency_code: "cad", origin_country: "CA" }));

  const r = await timed(base, { method: "POST", headers, body: JSON.stringify(body) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) { console.error("Chit Chats error:", r.status, JSON.stringify(d).slice(0, 500)); return null; }
  let ship = d.shipment || d;
  const id = ship && ship.id;
  try {
    if (id && !(ship.rates && ship.rates.length)) {              // rates not in the create response: read the shipment
      const g = await timed(`${base}/${encodeURIComponent(id)}`, { headers });
      const gd = await g.json().catch(() => ({}));
      ship = gd.shipment || gd;
    }
  } finally {
    if (id) {                                                     // drafts are free, but tidy up so the dashboard stays clean
      const del = timed(`${base}/${encodeURIComponent(id)}`, { method: "DELETE", headers }).catch(e => console.error("Chit Chats delete failed:", e && e.message));
      ctx && ctx.waitUntil ? ctx.waitUntil(del) : await del;
    }
  }
  const rates = (ship && ship.rates) || [];
  console.log("Chit Chats returned", rates.length, "rates:", rates.map(x => `${x.postage_type} ${x.payment_amount || x.purchase_amount}`).join(", "));
  return rates.map(x => {
    const amt = parseFloat(x.payment_amount || x.purchase_amount);
    return { cents: Number.isFinite(amt) ? Math.round(amt * 100) : null, provider: x.postage_carrier_type || "chitchats",
      name: x.postage_description || x.postage_type || "Shipping", ...daysFrom(x.delivery_time_description) };
  });
}

// Shippo (kept as an option; used only if Chit Chats isn't set up).
async function shippoRates(cart, to, env, C) {
  const CUR = C.shop.currency.toUpperCase(), box = parcelFor(cart, C);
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
    parcels: [{ length: String(box.l), width: String(box.w), height: String(box.h), distance_unit: "cm", weight: box.kg.toFixed(2), mass_unit: "kg" }],
    async: false
  };
  const r = await timed("https://api.goshippo.com/shipments/", {
    method: "POST", headers: { Authorization: `ShippoToken ${env.SHIPPO_API_KEY}`, "Content-Type": "application/json" }, body: JSON.stringify(body)
  }, 7000);
  const d = await r.json().catch(() => ({}));
  if (!r.ok) { console.error("Shippo error:", JSON.stringify(d).slice(0, 500)); return null; }
  console.log("Shippo returned", (d.rates || []).length, "rates from:", [...new Set((d.rates || []).map(x => x.provider))].join(", ") || "none");
  return (d.rates || []).map(x => ({ cents: toCents(x), provider: x.provider || "",
    name: `${x.provider || ""} ${(x.servicelevel && x.servicelevel.name) || ""}`.trim(),
    ...(x.estimated_days ? { min: x.estimated_days, max: x.estimated_days + 2 } : {}) }));
}

async function quote(cart, to, env, C, ctx) {
  const zone = C.zoneFor(to.country);
  const fallback = [{ name: `Shipping to ${zone.label}`, cents: zone.price }];
  let rates = null;
  try {
    if (env.CHITCHATS_CLIENT_ID && env.CHITCHATS_ACCESS_TOKEN) rates = await chitChatsRates(cart, to, env, C, ctx);
    else if (env.SHIPPO_API_KEY && env.SHIP_FROM_STREET && env.SHIP_FROM_CITY && env.SHIP_FROM_POSTAL) rates = await shippoRates(cart, to, env, C);
  } catch (err) { console.error("Shipping quote failed:", err && err.message); rates = null; }
  const handling = Math.max(0, parseInt(env.SHIPPING_HANDLING_CENTS || "0", 10) || 0);
  rates = (rates || []).filter(x => x.cents != null && x.cents > 0).map(x => ({ ...x, cents: x.cents + handling }));
  if (!rates.length) return fallback;
  // Every distinct service (cheapest copy of each), cheapest first, up to 5, always keeping the fastest.
  const byName = {};
  for (const x of rates) if (!byName[x.name] || x.cents < byName[x.name].cents) byName[x.name] = x;
  // Drop any option that another option beats on both price and speed (e.g. a pricier, slower service).
  const beats = (y, x) => y !== x && y.max && x.max && y.cents <= x.cents && y.max <= x.max && (y.cents < x.cents || y.max < x.max);
  const opts = Object.values(byName);
  const all = opts.filter(x => !opts.some(y => beats(y, x))).sort((p, q) => p.cents - q.cents);
  const picks = all.slice(0, 5);
  const fastest = all.filter(x => x.max).sort((p, q) => p.max - q.max || p.cents - q.cents)[0];
  if (fastest && !picks.includes(fastest)) picks[picks.length - 1] = fastest;
  return picks.sort((p, q) => p.cents - q.cents);
}

/* ---------- POST /api/checkout ---------- */
async function checkout(request, env, ctx) {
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
    const options = await quote(cart, to, env, C, ctx);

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
      if (o.min && o.max) {
        f.append(`${k}[delivery_estimate][minimum][unit]`, "business_day");
        f.append(`${k}[delivery_estimate][minimum][value]`, String(o.min));
        f.append(`${k}[delivery_estimate][maximum][unit]`, "business_day");
        f.append(`${k}[delivery_estimate][maximum][value]`, String(o.max));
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
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === "/api/checkout") return checkout(request, env, ctx);
    if (url.pathname.startsWith("/api/")) return json(404, { error: "Not found" });
    return env.ASSETS.fetch(request);
  }
};
