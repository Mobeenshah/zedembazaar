# Zedem Bazaar website: handover

Owner: Mobeen Shah. Brand: **Zedem Bazaar**: 3D printed heritage art (Pakistani truck art, mosques, landmarks, mountains, framed 3D city maps). Instagram: @zedembazaar. Based in Ontario, Canada; prices in **CAD**.

This document is for continuing the work in Claude Code. Read it fully before changing anything.

---

## 1. TL;DR: where things stand (Nov 29, 2026, ~10 pm ET)

- The live site **https://zedembazaar.netlify.app** is on Netlify's **free plan and has run out of credits**: 300 credits per month, and each production deploy costs 15. The project is likely **paused**, so visitors may see "Site not available".
- The **owner chose to move hosting to Cloudflare Pages** (free, no per-deploy credits). That move is **half done** (see §6).
- **Checkout** went through three designs tonight; the **current, tested design is "address first → Stripe hosted Checkout"** (see §4). It was packaged but **never deployed**, because the credits ran out.
- **Do not make the owner upload repeatedly.** He's understandably frustrated by repeated uploads tonight. Test everything locally first and hand over **one** final upload. Ideally, set up **GitHub + Cloudflare Git integration** so future changes deploy automatically (see §8).

---

## 2. What's in this package

```
HANDOVER.md            ← this file
netlify-version/       ← complete, tested project as it was built for Netlify
  public/              ← the static site (index.html, checkout.html, success.html, app.js, style.css, products.js, img/)
  netlify/functions/checkout.js   ← creates Stripe Checkout Session (address-first + Shippo quotes)
  netlify/lib/quotes.js           ← Shippo live-rate logic + fallback zone rates
  netlify.toml
  README.md
cloudflare-wip/        ← started migration to Cloudflare Pages (static site only so far, see §6)
  products.js          ← converted to a JSON data block readable by both browser and worker
  checkout.html        ← already posts to /api/checkout
  (no _worker.js yet)
```

---

## 3. The site (front end)

Plain HTML/CSS/JS, no framework or build step. Files in `public/`:

- **index.html / style.css / app.js**: the shop:
  - sticky header with the real logo (image crops of the owner's logo: `img/logo-mark.png`, `img/logo-word.png`, `img/logo-full.png`)
  - blue sale hero with a big "Shop now" button and a collage of 3 featured pieces
  - scrolling ticker, a "Fresh from the workshop" photo strip, and the product grid with search, category chips and sort
  - custom name-plaque builder, about section, footer
  - slide-in cart drawer (stored in `localStorage` key `zb-cart`)
- **Cart "Checkout securely"** goes to `checkout.html`.
- **checkout.html**: order summary plus a shipping-address form (name, email, phone, country, street, city, province/state dropdown for CA/US, postal code). The address is remembered in `localStorage` key `zb-addr`. It POSTs `{address, items}` to the checkout endpoint, then redirects to the returned Stripe URL.
- **success.html**: thank-you page; clears the cart.
- **products.js**: the single source of truth for the catalogue and shop settings, read by the browser AND the server:
  - **44 products** in 7 categories: Truck art, Mosques, Landmarks, Mountains, City maps, Home, Gifts.
  - Prices in **cents of CAD**.
  - `photo` field for real photos. Only 2 real photos so far: `img/pakistani-truck.jpg` and `img/faisal-masjid.jpg`, plus `img/faisal-masjid-window.jpg` used in the Instagram strip. Everything else uses inline SVG illustrations drawn in `app.js` (the `ART` object).
  - `SHOP.sale`: `{on:true, percent:15, label:"Launch Sale"}`. Applied to display AND checkout. The owner chose to keep it on.
  - `SHOP.testMode:false`: hides the test-mode banner.
  - `SHOP.parcels`: **estimated** box kg/cm per category for shipping quotes. The owner should give real packed sizes.
  - `SHOP.shipping`: backup zone rates (Canada $12, US $18, International $35). Also defines the **allowed ship-to countries**: CA, US and ~39 international.
  - `SHOP.featured`, `SHOP.instagram`, and `SHOP.links` (WhatsApp and email are still empty).

### Prices (set by the owner)
- **Mosques: $30 each:** Faisal Masjid, Sultan Ahmed (Blue) Mosque, Masjid Al-Aqsa, Badshahi, Masjid an-Nabawi, Sheikh Zayed, Hagia Sophia, Wazir Khan, Hassan II.
- **Landmarks, $30–50:**
  - $35: Minar-e-Pakistan, CN Tower, Pyramids, Pisa
  - $40: Eiffel, Big Ben, Statue of Liberty
  - $45: Makkah Clock Tower, Burj Khalifa
  - $50: Taj Mahal, Colosseum
- **Mountains: $40:** K2, Nanga Parbat, Rakaposhi, Everest, Fuji, Matterhorn.
- **3D framed city maps: $50:** Toronto, New York, London, Lahore, Karachi, Islamabad, Istanbul, Dubai, Paris.
- **Pakistani Truck: $40.**
- **Still sample prices (owner said keep them for now):** Rickshaw $40, Jingle Bus $48, Tonga $42, Lantern $32, Tissue Box $38, Peacock $28, Keychain $9, Name Plaque $25.

---

## 4. Checkout and shipping: CURRENT design (tested, not deployed)

**Flow:** cart → `checkout.html` (customer enters address) → server:
1. validates the cart against `products.js` (server-side prices, so no tampering)
2. gets **live Shippo quotes** for that address and cart box (`quotes.js`)
3. creates a **Stripe Customer** with that shipping address
4. creates a **hosted Stripe Checkout Session**:
   - `customer` + `customer_update[shipping]=auto` and `[name]=auto`, so the address is prefilled
   - `shipping_address_collection.allowed_countries = [that one country]`
   - `shipping_options` = up to 5 live quotes (each carrier's cheapest service plus the overall fastest, with delivery estimates)
   - `phone_number_collection`, and `metadata` with `shop` and `cart`
   - `success_url`/`cancel_url`

   The endpoint returns `{url}`.
5. Plaque text and colour go in line-item product metadata, and the sale % is noted in the description.

**Verified:** I created this exact session shape (customer + customer_update + 2 shipping options + 1 allowed country) in the Stripe **sandbox**. It was accepted (total CA$18.41 = $7.65 + $10.76 UPS). Mocked unit tests and a Playwright browser test of `checkout.html` passed. **Not yet verified end to end on a live host.**

**If Shippo fails**, it falls back to the zone rates, so checkout never breaks.

### Abandoned designs (don't repeat these)
1. **Cart-side zone picker (Canada/US/Intl flat rates).** The owner rejected it; he wants accurate rates "like Amazon" based on the actual address.
2. **Stripe embedded form (`ui_mode=form`, `stripe.initCheckoutFormSdk`, Stripe.js `endive`) with `runServerUpdate` to set shipping after address entry.**
   - The form loaded and shipping updated correctly (the session showed CA$10.76 UPS).
   - **Pressing Pay did nothing:** no PaymentIntent was ever created.
   - Never diagnosed: we never got a browser console error. It needed `STRIPE_PUBLISHABLE_KEY`, which the current design no longer uses.

---

## 5. Accounts, services and environment variables

**No secrets are in this package.** The owner holds all keys.

| Service | Status |
|---|---|
| **Stripe** | Sandbox "Zedem Bazaar sandbox" (`acct_1UefumRtjVgFDa9L`, test mode). **Live account activation is in progress or unconfirmed.** Earlier the owner briefly had live keys set and Pay failed, likely because the account wasn't activated. He was told to stay on `sk_test_` until Stripe confirms activation. Public business name in the sandbox shows "Zedem Bazaar sandbox"; he was told how to rename it. Stripe Tax is not enabled. |
| **Shippo** | Account exists. **Test token in use; live token pending** (Shippo said ~3 hours from ~9:10 pm). In test mode only **UPS** returned rates. Canada Post (Shippo master account, shows "Enabled") returned: *"There is a mismatch between the endpoints and the authorization… production keys"* and *"Your account is restricted from using this carrier."* Expected fix: live token, plus completing Shippo billing/business details. DHL Express and the US UPS master account don't ship from Canada (normal). |
| **Netlify** | Project `zedembazaar`, site id `5e4c8680-86ec-481d-a61d-3e083f9056aa`. **Out of credits.** Warning: the project is **also linked to an old Git source** created by Netlify's AI agent, and **"Trigger deploy" rebuilds that OLD version** (USD, hosted checkout, free shipping, US only). Manual drag-drop deploys showed as "deploy-preview" context and had to be published. Team setting `requiresSSOTeamLogin: all` was observed (unclear whether it restricts public visitors). |
| **Cloudflare** | Not set up yet (owner chose it, but no account steps taken). |
| **GitHub** | Not set up yet. |

**Server environment variables** (same names for Netlify or Cloudflare):
- `STRIPE_SECRET_KEY`: `sk_test_…` now, `sk_live_…` once the Stripe account is activated
- `SHIPPO_API_KEY`: `shippo_test_…` now, `shippo_live_…` when Shippo issues it
- `SHIP_FROM_STREET`, `SHIP_FROM_CITY`, `SHIP_FROM_PROVINCE` (`ON`), `SHIP_FROM_POSTAL`, `SHIP_FROM_PHONE`, `SHIP_FROM_EMAIL`: the owner's ship-from address in Ontario. Keep this out of public files.
- Optional: `SHIPPING_HANDLING_CENTS`, and `STRIPE_AUTOMATIC_TAX=true` once Stripe Tax is set up.
- `STRIPE_PUBLISHABLE_KEY` is **no longer needed**.

---

## 6. Cloudflare: LIVE (Nov 30)

- Live URL: **https://zedembazaar.zedembazaar.workers.dev**. It's deployed as a Cloudflare **Worker** with static assets (via `wrangler.jsonc`), auto-built from GitHub `Mobeenshah/zedembazaar` `main`. `keep_vars: true` keeps the dashboard variables.
- Sandbox test purchase succeeded: keychain $7.65 + UPS Standard $10.76 (live Shippo test quote) = $18.41, paid.
- Next: live Stripe key, live Shippo token, Instagram bio, delete Netlify, optional custom domain.

### Earlier packaging notes

**Final package: `zedem-bazaar/`** (site in `zedem-bazaar/site/`, owner steps in `zedem-bazaar/README.md`).
- `site/_worker.js`: ports checkout.js + quotes.js, reads prices from `/products.js` at runtime, `POST /api/checkout`, everything else goes to the static assets.
- `site/_routes.json`: only `/api/*` invokes the worker, which saves free-plan requests.
- success_url/cancel_url use Pages clean URLs (`/success`, `/checkout`).
- Tested: 16 mocked unit checks (prices with sale, plaque metadata, Shippo picks + handling, fallback, validation); `wrangler pages dev` routing; Playwright cart → address → POST → redirect → cart cleared.
- NOT yet tested: real Stripe/Shippo calls from Cloudflare (needs owner's env vars).

### Original migration notes

**Constraint:** Cloudflare Pages **dashboard drag-and-drop does not compile a `functions/` folder**. Use either a **`_worker.js`** (advanced mode) in the upload root, Wrangler, or **Git integration**. A Direct Upload project **cannot later switch to Git integration**, so if you want Git auto-deploys, create the project from Git from the start.

**Done (in `cloudflare-wip/`):**
- static site copied
- `checkout.html` now POSTs to **`/api/checkout`**
- `products.js` converted to a **JSON block between `/*DATA*/` and `/*END*/`** (`var ZB = /*DATA*/{"products":[…],"shop":{…}}/*END*/;` then it sets `window.PRODUCTS`/`window.SHOP`). The worker is meant to read prices from this same file at runtime (`env.ASSETS.fetch('/products.js')` → slice between markers → `JSON.parse`), so prices can never get out of sync. Parsing was verified: 44 products.

**To do:**
1. Write **`_worker.js`** (ES module): `export default { fetch(request, env, ctx) }`.
   - `POST /api/checkout` → port `netlify/functions/checkout.js` + `netlify/lib/quotes.js`. Read env from `env.*` instead of `process.env`, and products from the `/*DATA*/` block, cached per isolate.
   - Everything else → `env.ASSETS.fetch(request)`.
   - Plain `fetch`, `URLSearchParams` and `AbortController` all work in Workers.
2. Test locally with `npx wrangler pages dev cloudflare-wip`, with mocked or sandbox Stripe and Shippo. Browser-test cart → address → redirect.
3. Owner creates the Cloudflare Pages project, adds the env vars under **Settings → Variables and Secrets**, and does **one** upload (or connects Git). Point the Instagram bio at the new `*.pages.dev` URL. Optionally add a custom domain like zedembazaar.com.
4. Run a test purchase on the sandbox: card `4242 4242 4242 4242`, any future expiry (e.g. 12/30), any CVC (e.g. 123). Check the session in Stripe.

---

## 7. Other open items
- Real **product photos**: only the truck and the Faisal Masjid so far. The hero's third card (Toronto map) is still a drawing.
- **Real packed box sizes and weights** per category to make Shippo quotes accurate.
- **WhatsApp number and email** for `SHOP.links` (still empty).
- Real prices for the 8 sample-priced items.
- **GST/HST**: Stripe Tax isn't enabled; ask the owner whether he's registered.
- Stripe **branding** (logo, colours #1f4fa3 / #dc3a1f) and public business name "Zedem Bazaar" on the **live** account.
- The site still mentions "Launch Sale 15% off". Confirm with the owner whether it continues.
- Preview copy of the site (claude.ai artifact, not public): https://claude.ai/artifact/7SP6NYQARy2u5ZpZEWyBej

---

## 8. Lessons from tonight (please follow them)
- **Batch changes and test locally before asking the owner to deploy.** Every Netlify production deploy cost 15 of his 300 free credits, and repeated uploads exhausted them.
- **Never tell him to use Netlify "Trigger deploy"** on the old project; it rebuilds the old Git version.
- Changing env vars on Netlify or Cloudflare needs a new deployment to take effect.
- Stripe keys must come from the **same mode/account**. A test publishable key with a live secret key, or the reverse, left the embedded form stuck loading.
- Keep explanations short and give exact click paths, including test card details (number, expiry, CVC).
- Best long-term setup: **GitHub repo + Cloudflare Pages Git integration**, so Claude Code pushes and the site deploys itself, with no manual uploads.
