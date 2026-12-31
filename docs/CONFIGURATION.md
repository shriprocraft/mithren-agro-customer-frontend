# Configuration

All configuration is through public environment variables (`NEXT_PUBLIC_*`), listed in `.env.example`. Copy it to `.env.local` (git-ignored) and fill in what you have. **These values are sent to every visitor's browser: never put a secret, API key or password in them.** They are read when the app is built, so rebuild (`npm run build`) or restart `npm run dev` after changing one.

Nothing here has a default production value: no URL was invented. When a value is missing or unsafe, the site shows a safe state instead of a broken link.

| Variable | Used by | When empty or invalid |
|---|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | The customer backend (`src/config/api.ts`): sign-in in `backend` mode and address lookup | Sign-in can't use `backend` mode; a detected position shows "no address" and the customer types it |
| `API_PROXY_TARGET` | Server-only. The backend origin (e.g. `https://5-223-83-231.sslip.io`) that this site's `/api/v1/*` forwards to (`next.config.ts`). On Vercel, set it and set `NEXT_PUBLIC_API_BASE_URL` to the site's own origin + `/api/v1`, so the session cookie is first-party | No proxy: the browser calls `NEXT_PUBLIC_API_BASE_URL` directly (local development) |
| `NEXT_PUBLIC_AUTH_MODE` | Sign-in adapter: `backend` (needs the URL above) or `mock` (development mock: nothing is verified, ignored in production builds) | Sign-in is unavailable and **no order can be placed** |
| `NEXT_PUBLIC_CATALOG_SOURCE` | Catalogue (`src/services/catalog.ts`): `backend` reads products, combo boxes, categories and vendors from the API (`GET /catalog/*`), cached for a few minutes. The build reads it too, so the backend must be reachable when building | The sample catalogue in `src/data` |
| `NEXT_PUBLIC_VIDEO_FARM_TO_HOME_URL` | Homepage video card "From Farm to Your Home" | Poster image with "Video coming soon"; no play button, nothing downloaded |
| `NEXT_PUBLIC_VIDEO_GROW_WITH_US_URL` | Homepage video card "Grow With Mithren Agro" | Same |
| `NEXT_PUBLIC_DEMO_TOOLS` | `true` shows the demo tracking controls in a production build (development always shows them) | Hidden in production |

### Site address

The storefront's address is `https://www.mithrenagro.com`. `customer.mithrenagro.com` redirects there permanently (308, `next.config.ts`), keeping the path and query string; plain `mithrenagro.com` does too, in Vercel's domain settings.

### Fixed external links

`src/config/external-links.ts` holds two fixed addresses, not environment variables: `INVESTOR_SITE_URL` (`https://investor.mithrenagro.com`, Investor Opportunities' "Explore more" and "Visit the Investor Portal") and `SELLER_SITE_URL` (`https://seller.mithrenagro.com`, "Go to Seller Portal" on `/seller-opportunities`). Both open in a new tab with `rel="noopener noreferrer"`.

The same file has `DELIVERY_SITE_URL` ("Go to Delivery Portal" on `/delivery-opportunities`).

### Placeholders to replace before launch

| What | Where | Now |
|---|---|---|
| Social profiles (WhatsApp, Instagram, YouTube, LinkedIn, Facebook) | `socialLinks` in `src/config/site.ts` | Mithren Agro's own accounts; also listed in the homepage's structured data. WhatsApp uses the support number instead once one is saved in the Super Admin Portal (or `src/config/support.ts`) |
| The 18 completed projects | `src/config/completed-projects.ts` | Sample names, texts and pictures, labelled as samples on the About page until `placeholder` is `false` |
| The company story | `src/app/about/page.tsx`, or the `about-us` page in the Super Admin Portal | Draft copy without dates or figures |

### Delivery Partner applications

The "Apply as a Delivery Partner" form posts to `POST {NEXT_PUBLIC_API_BASE_URL}/delivery-applications`. The **backend** emails it to the team: set `DELIVERY_APPLICATIONS_EMAIL` there (defaults to `mithrenagro@gmail.com`) alongside its existing `EMAIL_PROVIDER` / SMTP settings. No address or mail setting is ever sent to the browser. Without `NEXT_PUBLIC_API_BASE_URL` the form says applications can't be sent right now.

### Agent applications

The form on `/agent-benefits` posts to `POST {NEXT_PUBLIC_API_BASE_URL}/agent-applications` and is emailed the same way, to the backend's `AGENT_APPLICATIONS_EMAIL` or, when that isn't set, to `DELIVERY_APPLICATIONS_EMAIL`. Deploy the backend first: without that endpoint the form says the application couldn't be sent.

## Running sign-in locally

- **With the local backend** (phone sign-in): set `NEXT_PUBLIC_API_BASE_URL=http://localhost:8000/api/v1` and `NEXT_PUBLIC_AUTH_MODE=backend` in `.env.local`, start the backend with its development fake sender (`OTP_SENDER=fake`, see the backend README) and run `npm run dev`. No text message is sent: the backend writes each code to its own git-ignored outbox file (`.local/otp-outbox.jsonl` in the backend repository), and the code never appears in an API response or on screen.
- **Without a backend** (the development mock): put `NEXT_PUBLIC_AUTH_MODE=mock` in `.env.local` and run `npm run dev`. The browser journey test (`npm run test:e2e`) needs this mode to reach checkout. The screen shows a random code to type; it sends nothing, verifies nobody and never simulates Google.

**Production builds ignore `mock`, so a deployment without a backend can't take orders.** Email and Google sign-in are not implemented yet: the Email tab is hidden and Google is shown disabled (`src/config/auth.ts`). Backend, Google and provider settings: `docs/BACKEND_CONTRACTS.md`.

## Accepted values

- **Links** (`*_URL` for the portal and applications): absolute `https://` URLs. `http://` is accepted only for `localhost` / `127.0.0.1`, for local testing. Anything else (`javascript:`, `data:`, protocol-relative `//host`, plain `http://` to another host) is ignored. Validation: `safeExternalUrl` in `src/config/external-links.ts`.
- **Videos**: an `https://` URL or a path to a file under `public/` (for example put `farm-to-home.mp4` in `public/videos/` and set `/videos/farm-to-home.mp4`). MP4 (H.264/AAC) plays in every supported browser. Validation: `safeMediaUrl`.

## Policy rules

`src/config/policies.ts` holds the rules the policy pages state and the order screens apply:

| Setting | Current value | Used by |
|---|---|---|
| `cancellation.packedStatus` | `ready_for_dispatch` ("Ready for Dispatch", the packed state) | Cancellation and Refund Policy table, Terms, support FAQ, the note on each order |
| `returns.eligibleCategories` | `["womens-apparel"]` | Return Policy, Terms, support FAQ, the order note |
| `returns.windowDays` | `10` (from the delivery date) | Same |
| `lastUpdated` | `null` (shows "to be added") | Every policy page |

`policyPlaceholders` lists the business details still missing (registered address, CIN, support email and phone, Grievance Officer, jurisdiction). They appear highlighted on the pages until replaced. **All policy pages are drafts and must be reviewed by a qualified Indian lawyer before publication.**

## Product options

Options (weights, packs, sizes) are sample data in `src/data/products.ts` (`productOptions`). When the catalogue comes from the seller portal or an API, it must return `variants`, `variant_type` and `default_variant_id` per product, with each option's own price and stock (see `ProductVariant` in `src/types/catalog.ts`); the storefront needs no other change.

## Changing the copy

- Video titles, descriptions and poster images: `homeVideos` in `src/config/external-links.ts`.
- Agent Benefits content (Agents who introduce investors): `src/app/agent-benefits/page.tsx`. Seller and Delivery Opportunities: `src/app/seller-opportunities/page.tsx` and `src/app/delivery-opportunities/page.tsx` (what both say: `src/components/opportunities/RolePage.tsx`). Investor Coming Soon page: `src/app/investors/page.tsx`.
- Both pages describe **proposed** terms. Replace their provisional notices and "Not yet published" list once official documents exist. Have any future investor wording reviewed by a qualified adviser before launch.
