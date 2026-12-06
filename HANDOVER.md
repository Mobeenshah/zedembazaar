# Zedem Bazaar website: handover (Dec 4, 2026)

Owner: **Mobeen Shah**. Brand: **Zedem Bazaar**, 3D printed heritage art: Pakistani truck art, mosques, landmarks, mountains and framed 3D city maps. Based in Ontario, Canada; prices in **CAD**.

| | |
|---|---|
| Live site | **https://shop.zedembazaar.workers.dev** |
| Code | GitHub **Mobeenshah/zedembazaar**, branch `main` |
| Instagram | @zedembazaar |
| Email | zedembazaar@gmail.com |

**Everything is LIVE**: real Stripe payments, live Chit Chats shipping quotes, auto-deploys.

---

## 1. How changes go live
- A push to `main` triggers **Cloudflare Workers Builds**, which deploys the Worker named **`shop`** in about a minute. No manual uploads are needed.
- To check a deploy, read the GitHub check-runs on the commit: `Workers Builds: shop` should be `success`.
- Config is in `wrangler.jsonc`:
  - `main: site/_worker.js`
  - assets come from `./site`, with `run_worker_first: ["/api/*"]`
  - `keep_vars: true` keeps the dashboard variables
  - **Never put secrets or the ship-from address in it.**
- Netlify is the old host (out of credits). Don't use it, and never tell the owner to "Trigger deploy" there. It can be deleted when he wants.

## 2. Files
```
site/index.html, style.css, app.js   shop front end (plain HTML/CSS/JS, no build)
site/products.js                     ALL products + shop settings (JSON between /*DATA*/ and /*END*/)
site/checkout.html                   address form → POST /api/checkout → redirect to Stripe
site/success.html                    thank-you page, clears cart
site/_worker.js                      the checkout API (Stripe + shipping quotes)
site/img/                            real product photos
site/.assetsignore, _routes.json     hide worker files / Pages compatibility
README.md                            owner setup notes
```
The worker reads prices from `products.js` at runtime, so a price change there applies to checkout too.

## 3. products.js: how to edit
The header comment documents every field. The main ones:
- Product fields:
  - `id`, `name`, `cat`
  - `price` in **cents** of CAD
  - `size` (the subtitle line)
  - `art`/`tint`, the SVG drawing used when there's no photo
  - `badge`
  - `photo` (the thumbnail), `photos` (the gallery), `focus` (CSS object-position)
- `shop.sale`: `{on:true, percent:15, label:"Launch Sale"}`. It applies to display and checkout. Keep it on until the owner says otherwise.
- `shop.featured`: hero cards, up to 4. It's currently truck, sultan-ahmed (Blue Mosque), map-toronto and everest. Four cards get the `.collage.four` 2×2 layout.
- `shop.instagram`: the "Fresh from the workshop" strip. **One tile per product, no repeats** (the owner asked). It currently has 6 tiles.
- `shop.reviews`: **real reviews only**, and only ones the owner confirms are genuine. Never invent reviews. The current one is from Mobeen in Toronto, about the truck and Al-Aqsa. The "X out of 5 from N reviews" summary always shows (owner's choice).
- `shop.parcels`: **estimated** box size and weight per category, used for shipping quotes. The owner hasn't given real sizes yet.
- `shop.plates`: data for the number-plate builder. **That product was removed**, so the builder is hidden; it reappears automatically if a product with id `number-plate` is added back.
- `shop.links`: Instagram and email are set; WhatsApp is empty.

**Adding photos:** save them to `site/img/<id>.jpg`, resized to 1200px wide at quality 84. Then add `"photo"`, `"photos"`, and usually `"focus":"50% 72%"`. Check with Playwright on desktop (1300px) and phone (390px) before pushing.

## 4. Catalogue (36 pieces, all with real photos except the Name Plaque builder)
- Owner rule: **only list pieces that have real photos.** Pieces without photos were removed (Dec 6).
- Truck art: Pakistani Truck $40, Rickshaw $40, Tonga $42
- Mosques ($30): Faisal, Sultan Ahmed (Blue), Al-Aqsa, Sheikh Zayed, Badshahi
- Landmarks: Minar-e-Pakistan, Makkah Clock Tower, Taj Mahal, CN Tower, Eiffel, Big Ben, Statue of Liberty, Empire State ($40, new), Burj Khalifa, Colosseum, Pyramids, Pisa. Lifestyle photo first, grey studio cut-out (`img/landmark-*.jpg`) second.
- Mountains ($40): K2, Nanga Parbat, Rakaposhi, Everest, Fuji, Matterhorn, Kilimanjaro, Denali, Mont Blanc, Aconcagua
- City maps: Toronto $50 only. Other cities are custom requests: the "Your city, in 3D" card and the map product viewer ask customers to email or DM the city and area (prefilled email with City / Area / Frame text).
- Home: Lantern $32, Tissue Box $38, Peacock $28 (listed size 112 × 95 mm may be wrong; ask owner)
- Gifts: Rosette Keychain $9, Custom Name Plaque $25
- Sample prices still unconfirmed: Rickshaw, Tonga, Lantern, Tissue Box, Peacock, Keychain, Name Plaque.

## 5. Site features
- **Hero:** sale banner, plus 4 tilted photo cards with a 15% OFF badge.
- **Ticker**, then the "Fresh from the workshop" strip with a follow tile only when tiles % 3 ≠ 0.
- **Product grid:** search, category chips and sort.
- **Product viewer** (`<dialog>`): a swipeable photo gallery with thumbnails.
- **Custom request buttons** ("Email us" with a prefilled subject and body, and "DM on Instagram" via `https://ig.me/m/zedembazaar`):
  - at the end of the grid, with wording per category ("Want a different mountain?", "Want your own city?", and so on), and for no-result searches
  - inside each product viewer
  - under the plaque builder
- **Name plaque builder:** name plus 4 colours, $25.
- **Reviews section:** hidden when there are none.
- **About section and footer.** The cart drawer uses `localStorage` `zb-cart`; stale or removed IDs are filtered out.

## 6. Checkout and shipping (live)
Flow: cart → `checkout.html` (address, saved in `zb-addr`) → `POST /api/checkout`. The worker:
1. Validates the cart against `products.js` prices, with the sale applied.
2. Gets **live Chit Chats rates**.
   - It creates a draft shipment with `postage_type:"unknown"`, reads `rates[]`, then deletes the draft.
   - It sends line items for non-CA/US destinations.
   - If Chit Chats isn't configured or fails, it tries Shippo (only if its key is set), then the backup zone rates: CA $12, US $18, Intl $35.
3. Filters the options:
   - dedupe by service name
   - **hide any option beaten on both price and speed** (owner's choice)
   - sort by price, at most 5, always keeping the fastest
4. Creates a Stripe Customer with the address, then a hosted Checkout Session.
   - Session settings: `customer_update[shipping]=auto`, only that country allowed, shipping options with delivery estimates, phone collection, and metadata for the plaque text and colour.

Shipping options are fixed when the Stripe page is created; to test a change, start a **fresh** checkout.

**Cloudflare variables** (shop → Settings → Variables and Secrets):

| Name | Type | Purpose |
|---|---|---|
| `STRIPE_SECRET_KEY` | **Secret** | `sk_live_…` |
| `CHITCHATS_CLIENT_ID` | Text | Chit Chats client ID |
| `CHITCHATS_ACCESS_TOKEN` | **Secret** | Chit Chats token |
| `CHITCHATS_BASE_URL` | Text | Optional; staging host for tests |
| `SHIPPO_API_KEY` | Secret | Optional backup. Shippo is blocked until the owner registers a business name (Ontario, about $60). |
| `SHIP_FROM_*` | Text | Ship-from address. **Never put this in the repo.** |
| `SHIPPING_HANDLING_CENTS` | Text | Optional; adds handling to each quote |
| `STRIPE_AUTOMATIC_TAX` | Text | `true` only once Stripe Tax is set up |

**Testing:** chitchats.com is DNS-blocked from the cloud sandbox. The API docs are at github.com/chitchats/chitchats-api-doc. Test the worker by importing `_worker.js` in Node with a mocked `fetch` and `ASSETS`, or run `npx wrangler dev`.

**Refunds:** Stripe Dashboard → Payments → open the payment → **Refund**.

## 7. Open items (owner to supply)
- Photos for the remaining pieces: landmarks, 4 mosques, 8 city maps, Rickshaw, Tonga, Home and Keychain.
- Real packed box sizes and weights, so quotes are accurate.
- Confirm the sample prices, and whether the Launch Sale continues.
- WhatsApp number, if wanted.
- GST/HST registration status (Stripe Tax is off).
- Business name registration, if he wants Shippo as a second carrier.
- Optional custom domain, for example zedembazaar.com.
- Delete the Netlify project and the old restricted Stripe key "API key for Netlify" when ready.
- Idea mentioned: a Bab-e-Swat piece.

## 8. Working rules (please follow them)
- **Test locally first**, with Playwright screenshots on desktop and phone, then push once. Batch changes.
- **Secrets:**
  - Never ask for keys in chat. The owner adds them in Cloudflare as **Secret** variables.
  - Keep the ship-from home address out of public files.
- **Never fabricate reviews.**
- **Instructions for the owner:** short, with exact click paths.
- **Commits:** clear messages, pushed to `main`.
