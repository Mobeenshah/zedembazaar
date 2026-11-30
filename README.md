# Zedem Bazaar: Cloudflare Pages

The website is in `site/`, which holds the shop, the checkout page and `_worker.js`, the secure checkout code. Products and prices live in `site/products.js`.

Everything was tested locally on Cloudflare's own dev server before packaging, so it should take **one** setup.

---

## Pick ONE way to put it online

### Option A (recommended): GitHub + Cloudflare, with automatic deploys afterwards
After this one-time setup, changes go live by themselves when they are pushed to GitHub, so there's nothing to upload by hand again.

1. **GitHub:** sign up at github.com, then click **+ → New repository**.
   - Name: `zedem-bazaar`
   - Visibility: **Private**
   - Click **Create repository**
2. On the new repo page, click **uploading an existing file**. Drag in the **contents** of this folder: `README.md` and the `site` folder. Then click **Commit changes**.
3. **Cloudflare:** sign up at dash.cloudflare.com, then go to **Workers & Pages → Create → Pages → Connect to Git**. Pick GitHub and allow access to `zedem-bazaar`.
4. Build settings:
   - Framework preset: **None**
   - Build command: *(leave empty)*
   - Build output directory: **`site`**
5. Click **Save and Deploy**, then do the variables step below.

### Option B: one drag-and-drop upload
1. In Cloudflare, go to **Workers & Pages → Create → Pages → Upload assets**. Name the project `zedembazaar`.
2. Drag in the **`site`** folder (not this outer folder) and click **Deploy site**.
3. Do the variables step below.

⚠️ A drag-and-drop project can never be switched to GitHub later. Choose A if you want automatic deploys.

---

## Variables (the same for A or B)
In the Pages project, go to **Settings → Variables and Secrets → Add**. Use type **Secret** for the keys and **Text** for everything else.

| Name | Value |
|---|---|
| `STRIPE_SECRET_KEY` | `sk_test_…` from the Stripe sandbox (switch to `sk_live_…` once Stripe activates the account) |
| `SHIPPO_API_KEY` | `shippo_test_…` (switch to `shippo_live_…` when Shippo issues it) |
| `SHIP_FROM_STREET` | your street address |
| `SHIP_FROM_CITY` | your city |
| `SHIP_FROM_PROVINCE` | `ON` |
| `SHIP_FROM_POSTAL` | your postal code |
| `SHIP_FROM_PHONE` | your phone number |
| `SHIP_FROM_EMAIL` | your email |
| `SHIPPING_HANDLING_CENTS` | optional; for example `200` adds $2 to every shipping quote |

Variables only apply to the **next** deployment. After saving them, redeploy once:
- **Option A:** Deployments → ⋯ next to the latest one → **Retry deployment**
- **Option B:** **Create deployment** and drag `site` in again

This is the only repeat step.

## Test purchase
1. Open your `….pages.dev` link and add something to the cart.
2. Click **Checkout securely**, enter a real address, and click **Continue to payment**.
3. On Stripe's page, pick a shipping option and pay with:
   - card **4242 4242 4242 4242**
   - expiry **12/30**
   - CVC **123**
4. Check that the payment appears in the Stripe sandbox under **Payments**, with your shipping address.

If Shippo can't quote, checkout still works and uses the backup rates: Canada $12, US $18, International $35.

## Last steps
- Put the `….pages.dev` link in your Instagram bio.
- Optional: add your own domain under **Custom domains**.
