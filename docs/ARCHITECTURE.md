# Architecture and Decisions

## Folder structure

```text
src/
├── app/                  # Routes, layouts, route-level loading/error/not-found files. No business logic.
├── components/
│   ├── layout/           # Shell: AnnouncementBar, SiteHeader (+ search, location, cart/wishlist/account menus), CategoryNavigation, SiteFooter
│   ├── home/             # Homepage sections: hero, category grid, product sections, shop browser, feature panels, bundles, banner
│   ├── products/         # ProductCard, CompactProductCard, PriceDisplay, StockBadge, AddToCartButton, WishlistButton, ProductQuickView
│   └── ui/               # shadcn/ui primitives (button, input, label, popover, dialog) and typography
├── config/               # site.ts (brand), design-tokens.ts (theme), motion.ts (shared animation timing)
├── context/              # Client providers: cart, wishlist, browse (category + search), screen-reader announcer
├── data/                 # Mock datasets only: categories, vendors, products, bundles, delivery areas
├── services/             # catalog.ts — the only layer pages call for data. Async functions over mock data.
├── types/                # Shared TypeScript models (draft API contract, snake_case fields)
├── hooks/                # Reusable React hooks (none needed yet)
└── lib/                  # Pure helpers: browse anchors, cart rules, filters, formatters, collections, utils
public/images/            # Static images
tests/                    # Vitest setup and tests (co-located *.test.tsx files in src/ also run)
docs/                     # Architecture notes and design reference
```

Further feature folders from the development guide (`components/filters`, `cart`, `checkout`, `orders`, `feedback`, `context/`) are added when the first file for them is written. Empty folders hold a `.gitkeep` so they survive in Git.

## Data flow

`data/*` → `services/*` (typed, Promise-returning) → pages → presentational components via props. Components never import from `data/` directly. Swapping mock services for real APIs should not require component changes.

## Decisions

| Decision | Reason |
|---|---|
| Next.js 16 App Router, React 19, TypeScript `strict` + `noUncheckedIndexedAccess` | Required by both documents; `noUncheckedIndexedAccess` recommended by the guide |
| Tailwind CSS v4, CSS-variable theming in `src/app/globals.css` | shadcn/ui v4 convention; components use semantic classes, not raw hex. Tailwind v4 has no `tailwind.config`, so the guide's "theme extension" is the `@theme inline` block |
| `src/config/design-tokens.ts` mirrored by `globals.css` | Guide Section G structure; `tests/design-tokens.test.ts` fails on drift. The token `accent` (gold) maps to `--highlight` because shadcn reserves `--accent` for hover surfaces |
| shadcn Input + Label instead of a labelled `Input` | shadcn keeps the control and label separate; the guide's `FormField` (checkout phase) will combine label, control and error |
| Button: pill shape, sizes `default`/`lg`/`icon`/`icon-lg` only, `loading` prop | Reference image + guide Section N (44 px minimum); shadcn's `xs`/`sm` sizes were removed because they are under 44 px |
| shadcn/ui initialised (Radix base, Nova preset), no components added yet | Agreed with the project owner; components are added only when a page needs them |
| lucide-react as the single icon library | Scope requires a consistent icon library; installed by shadcn |
| Framer Motion | Required by the guide; used only for purposeful motion, with reduced-motion respected |
| Vitest + React Testing Library + jsdom | Agreed with the project owner; Playwright E2E to be added when real flows exist |
| `@types/node` ^24 | Matches the Node 24 runtime and satisfies Vitest's peer range |
| No `.env.example` | No environment variables are used yet |
| Brand name in `src/config/site.ts` | Scope requires a configurable storefront name |

## Homepage (phase 2)

| Decision | Reason |
|---|---|
| ~~Category links and search target an on-page browser via `#shop-<slug>` anchors~~ **Superseded in phase 3:** they open `/products` with URL filters | `BrowseContext` was removed; the homepage keeps a small category preview |
| ~~Product names open a quick-view dialog~~ **Superseded in phase 3:** product names link to `/products/[productId]`; quick view moved to an eye button on product cards | Product details pages now exist |
| ~~Cart, wishlist and location are in-memory React state~~ **Superseded in phase 3:** cart and wishlist persist in localStorage (location is still per page) | See "State and persistence" below |
| ~~Account menu explains sign-in is coming, rather than linking to `/login`~~ **Superseded (7 Nov 2026):** it links to `/login`; see "Phone sign-in and live account pages" | Authentication is out of scope for this phase |
| Footer support/policy items are plain text marked "coming soon" | No destination pages exist; no contact details, social profiles or policies are invented |
| Server components by default; client components only for interactive pieces | `ProductCard` itself has no `"use client"`; only its cart, wishlist and quick-view controls do |
| Helpers shared by server and client code live in `lib/` and `components/products/category-icons.ts`, not in `"use client"` modules | Exports of a client module become client references and cannot be called during server rendering |
| Framer Motion only for the cart/wishlist badge pop (the homepage browser grid that also used it was removed in phase 4); hero entrance uses a CSS animation | Keeps JavaScript off the static hero; `MotionConfig reducedMotion="user"` and `motion-reduce:` variants honour reduced motion |
| Hero image uses `loading="eager"` + `fetchPriority="high"` instead of `preload` | Same priority without a separate preload hint |
| Liquid glass as Tailwind `@utility` classes in `globals.css` (`glass-header`, `glass-panel`, `glass-card`, `glass-chip`, `glass-field`, `glass-overlay`, `liquid-primary`); fills and blur radii are tokens in `design-tokens.ts` | Reproduces the reference's translucent surfaces with one consistent system; each surface has its own transparency, as in the image. Rims use inset shadows so `border` never shifts layout. An `@supports` fallback makes fills near-opaque where `backdrop-filter` is missing |
| Glass is used selectively: header, search field, wishlist/cart capsule, hero badge and floating chip, feature strip, carousel arrows, card wishlist hearts, popovers and dialogs. Content cards and section panels use the opaque `surface-card` utility (hairline edge, one soft shadow, no blur) | Glass on every card made the page look crowded and plastic; the reference keeps glass for floating and overlaid surfaces. Note: `backdrop-filter` makes an element the containing block for absolutely positioned children, so a card that loses glass must be `relative` to keep its `sr-only` text clipped (this caused horizontal overflow once) |
| Do not combine a `glass-*` or `surface-card` class with a `bg-*` class on the same element | Both set `background-color`, and `cn` cannot tell they conflict, so the winner depends on CSS order |
| `PageBackdrop` puts a few blurred foliage photographs along the page edges | The reference has out-of-focus leaves at the edges; the top pair also gives the header and hero glass real imagery to blur |
| From lg the header has a fixed height (`h-23`; `h-29` from xl, the proportions of `docs/reference/target-homepage.png`) and the hero pulls up under it (`-mt-23 pt-23`, `-mt-29 pt-29` from xl) | The target's hero photograph runs behind the glass header; the shorter 1024–1279 header keeps the first screen compact |
| Navigation and category tiles share one order (`src/lib/navigation.ts`): vegetables, fruits, organic groceries, seasonal produce, combo boxes, fertilizers, women's apparel | Matches the reference's row. The reference's leafy greens, herbs and exotic vegetables have no matching categories, so they are omitted rather than invented; categories added later are appended |
| Hero photo `public/images/mithren-hero-produce.png` (owner-supplied, 1536×1024); the hero fills the first screen and "Shop by category" is the next section | The image leaves open haze on the left for the copy. From lg it is anchored right at its own 3:2 ratio (88% of the hero height at 1024–1279px), so the crate stays clear of the copy and above the benefits strip; below lg it is a full-bleed band anchored right so the whole crate shows. Unlike the mockups' crate, this one carries no "MITHREN AGRO" branding |
| Logo: `public/images/mithren-agro-logo.png` used unmodified; `BrandMark` frames the measured artwork box and an SVG `feColorMatrix` filter makes the white background transparent at display time | The supplied PNG has no alpha channel and wide white margins. `mix-blend-mode: multiply` was tried and rejected: inside the translucent header/footer stacking contexts it leaves a visible white box |
| The reference is compared both at its literal 1024px width and at 1440px scaled down to 1024 | At 1024 its type would be 8–10px, so text keeps a legible minimum (11px) while the layout follows the reference's proportions; at 1440 the proportions match closely |
| Catalogue images carry an optional `studio` flag; `CatalogImage` shows studio cut-outs contained on white and other photos with a cover crop | Lets isolated product shots (`public/images/studio/`) be added one at a time without the remaining lifestyle photos looking worse. `tests/catalog-images.test.ts` fails if any product, combo box, category or tile image file is missing |
| Photography is licensed Unsplash stock stored in `public/images/` (see `docs/IMAGE_CREDITS.md`) | No real product photos supplied; local files avoid configuring an external image host |
| No ratings on product cards | The scope lists ratings on cards but forbids fabricating them; there is no review data |

## Customer journey (phase 3)

Checklist and acceptance audit: `docs/IMPLEMENTATION_CHECKLIST.md`. End-to-end run: `npm run test:e2e` (with `npm run dev` running).

### Routes

| Route | Rendering | Notes |
|---|---|---|
| `/products` | Static shell; results render on the client in `<Suspense>` (they read `useSearchParams`) | Search, filters and sort live in the URL (`lib/marketplace.ts`) |
| `/products/[productId]` | All catalogue items prerendered via `generateStaticParams`; params awaited inside `<Suspense>` | Cache Components has no `dynamicParams`; unknown ids call `notFound()` (soft 404 with `noindex`) |
| `/cart`, `/checkout/address`, `/checkout/review`, `/wishlist` | Static shell + client components | Show a loading state until browser storage has been read |
| `/orders/[orderId]/confirmation`, `/orders/[orderId]/tracking` | Static shell; the `params` promise is passed to a client component and read with `use()` in `<Suspense>` | Orders live in browser storage, so the server cannot know them |

URLs use product **ids** (owner instruction), not the slugs proposed in the scope.

### State and persistence

| State | Owner | Storage | Key |
|---|---|---|---|
| Cart lines | `CartContext` | localStorage | `mithren.cart` |
| Wishlist | `WishlistContext` | localStorage | `mithren.wishlist` |
| Saved addresses | `AddressBookContext` | localStorage | `mithren.addresses` |
| Checkout session (cart or "Buy now", chosen address) | `CheckoutContext` | sessionStorage | `mithren.checkout` |
| Orders and tracking history | `OrdersContext` | localStorage | `mithren.orders` |
| Marketplace search, filters, sort | URL query string | — | — |
| Default address | `AddressBookContext` | localStorage | `mithren.addresses.default` |
| Demo account marker, profile, preferences | `DemoAccountContext` | localStorage | `mithren.demo-session`, `mithren.demo-profile`, `mithren.demo-preferences` |

- `hooks/usePersistentState.ts` reads storage with `useSyncExternalStore`: server and hydration renders see the initial value (no mismatch), every reader of a key stays in sync (also across tabs), stored JSON is validated by a `parse*` function, and `set` reports whether the write was persisted. If storage is blocked, values live in memory for the session.
- Prices and names are always looked up from the catalogue (`lib/cart.ts resolveLines`); orders store a **snapshot** of each line so later catalogue changes do not alter past orders.
- `placeOrder` builds and validates the order (`lib/orders.ts buildOrder`), saves it, and throws if saving failed; purchased items leave the cart only after that.
- **This is demo persistence, not an order database.** Data is per browser, unauthenticated, editable by the user and lost when site data is cleared. There is no payment, seller notification or delivery partner.

### Demo tracking controls

There is no delivery backend, so the tracking page has a "Demo tools" panel that moves an order to its next stage (stages only move forward, one at a time, with a timestamp). It renders only when `NODE_ENV !== "production"` or `NEXT_PUBLIC_DEMO_TOOLS=true`, so production builds hide it from customers (verified).

## Experience upgrade (phase 4)

| Decision | Reason |
|---|---|
| Page-level Suspense fallbacks are at least one screen tall (`ProductDetailSkeleton`, `LoadingState fullHeight`, the marketplace fallback) | **Root cause of "product page opens at the bottom".** With Partial Prefetching a product page first renders its short loading shell. The browser clamped the old scroll position to that short page, Next.js saw the new page's top edge on screen and (by design) kept the position, and Chrome's scroll anchoring then held the footer in place while the product streamed in. It depended on viewport height (reproduced at 1024×768 and 1366×657, not at 1440×900). A full-height placeholder puts the page top off screen, so Next.js scrolls to the top. No custom scroll code was added |
| "View full details" in the quick view closes the dialog | Next.js keeps up to three previous pages alive (hidden); a dialog left open reappeared, still open, after Back |
| Internal links use `next/link` everywhere (category tiles, banners, section "view all" links) | Plain `<a>` caused full page reloads into the marketplace |
| *(Superseded by phase 6.)* Homepage order: hero, categories, fresh picks, seasonal, collection banners, groceries, farm essentials, apparel, combo boxes, closing banner. Each product appears once (`freshPicks` leaves out seasonal items; the 23-product "Shop the marketplace" grid was removed) | The grid repeated every other section and duplicated `/products`, which has the full search, filters and sorting. `tests/smoke.test.tsx` checks that no product link repeats |
| Mobile header: logo, location (pin only under 430px), wishlist/cart, account in one row; search below; category row last | Shopping content starts higher on the first screen; no action was removed |
| Product page: image, name, price per pack, availability, seller, quantity, Add to cart + Buy now in one row, then "Product details". Image 4:3 on phones; two columns from md (768px) | Purchase controls start on the first screen on common phones; the wishlist heart moved onto the image |
| Mini cart "Checkout" starts the cart checkout (or opens the cart when something blocks it) | It used to link to `/cart` under a Checkout label |

## Demo customer account (phase 5)

Full description, storage keys and the production checklist: `docs/DEMO_ACCOUNT.md`. **Demo only: no authentication, no security.**

| Decision | Reason |
|---|---|
| Routes: `/login`, `/register`, `/account` (+ `profile`, `orders`, `orders/[orderId]`, `track`, `addresses`, `wishlist`, `settings`), public `/support` | Scope §8 names `/account` and `/account/orders`; order tracking stays at `/orders/[orderId]/tracking` and is linked, not duplicated |
| `DemoAccountContext` (inside the order and address providers) owns only the demo marker, profile and preferences; samples go into the existing stores flagged `is_sample` | No second address book or order model; logout removes exactly the samples |
| `app/account/layout.tsx` renders `AccountShell` (sidebar from lg, swipeable section pills below) and always renders its page; each page wraps its content in `RequireDemoSession` | A layout that withholds its page makes Next.js report "Could not validate … instant navigation" (dropped segment); a per-page gate also avoids redirect loops |
| `CheckoutContext.start` clears the previous checkout's address choice | So the default address (My Addresses) is preselected in each new checkout |
| `CustomerAccountService` is a type only | Documents the future backend contract without fake calls |

## Storefront update (phase 6)

Configuration for the new external links and videos: `docs/CONFIGURATION.md`.

| Decision | Reason |
|---|---|
| *(Superseded by phase 7.)* Homepage: hero → two video cards → Shop by category → Seasonal picks → Combo boxes → closing "browse the marketplace" banner → footer. Fresh picks, the twin promo banners, Organic groceries, Farm essentials and Women's apparel rows were taken off the homepage only | Requested focus. The section components (`ProductSection`, `PromoBanners`, `OrganicGroceriesSection`, `FarmEssentialsSection`, `WomensApparelSection`) and `freshPicks` stay in the codebase; every product is still reached from the category tiles, header navigation and `/products`. "Browse Fresh Produce" was read as the closing `MarketplaceBanner` that follows Combo boxes |
| *(Superseded by phase 7: now in the hero's "Grow with Mithren Agro" bar.)* Hero actions: **Investor Opportunities** (`/investors`) and **Agent Benefits** (`/agent-benefits`) replace "Shop Fresh Produce" and "Meet Our Farmers" | Requested. `MeetFarmersButton` (a popover only the hero used) was removed. Both pages are also linked from the footer ("Grow with us") |
| *(Superseded by phase 7: the strip is no longer shown.)* The hero's benefits strip lost its liquid-glass layers (translucent outer plate, reflection gradient, inset rims, glass icon chips); it is one near-opaque white panel with a light blur and a hairline border | Requested; the strip's content and layout are unchanged. Other glass surfaces (header, floating hero card, overlays) were not changed |
| `/investors` and `/agent-benefits` are static pages; all benefits are labelled as proposals, and no earnings, returns or eligibility are promised | No official policy exists. `ProvisionalNotice` marks proposed content; "Not yet published" placeholders hold the future policy documents |
| External destinations come only from `NEXT_PUBLIC_*` variables, validated by `safeExternalUrl` (https; http only for localhost). Missing → disabled "coming soon" button plus a note (`ExternalCta`) | Never invent URLs; never show a button that looks like a working application form; a bad value can't become a `javascript:` link |
| Video cards (`VideoCard`): `preload="none"`, poster through `next/image`, play only on request, the browser's own controls after starting, loading and error states, "coming soon" without a source | No video files exist in the repository; no autoplay with sound; nothing large is downloaded until asked |
| Toasts: one `ToastProvider` (no library), bottom of the screen, de-duplicated by id. Add to cart shows "Added to cart successfully!" only when `addItem` returns "added"; at the 20-item limit an error toast; if the browser won't store the cart, an info toast says it lasts for this visit | Requested feedback without a second toast library; success is never reported before the cart accepted the item |
| Browser-storage writes report whether they were saved (`usePersistentState.set` already returned it; the cart and address book now pass it on). Address add/edit/delete/default and cart removal toast success only when saved, otherwise an error | All "create/update/delete" operations in this frontend are synchronous localStorage writes: there is nothing to wait for, so no spinners or fake delays were added; the real failure (blocked storage) is reported |
| Shop toolbar: search, **Category** and **Sort** dropdowns (`ui/select.tsx`, Radix), Filter drawer. Controls update at once (`useOptimistic`); the results follow the committed URL, and if the navigation takes over 150 ms the grid shows `ProductGridSkeleton` and the count says "Updating results…" | Results come from the URL (back/forward and sharing keep working). The skeleton reflects the real router wait, never an artificial delay |
| `NavigationProgress`: a 2px bar at the top while a same-site link navigation is pending, shown only after 150 ms, cleared when the URL changes (10 s safety stop) | Immediate feedback for slow navigations without flashing on prefetched (instant) ones. Route-level loading UI was already in place: every dynamic route's static shell has a full-height Suspense fallback, which is what a `loading.tsx` would add |
| Buy now, Explore Demo Account and external CTAs show a spinner/"Opening…" while navigating (`useTransition`, `<Button loading>`) | Feedback on actions that leave the page |
| Page scrollbar hidden (`html { scrollbar-width: none }` + WebKit rule); swipe rows use the `scrollbar-none` utility | Requested clean look; overflow is never set to hidden, so wheel, touch, trackpad and keyboard scrolling are unchanged |
| Signed-out account menu: "Orders in this browser" became a **My Orders** link to `/account/orders` (the existing order history, still behind the demo gate); the latest orders stay listed beneath it | Requested label; access rules unchanged, and guests can still open their tracking pages from the list |
| Order history shows a skeleton until saved orders are read, an empty state, and a warning when site storage is blocked | Requested loading, empty and error states, based on what can actually fail here |

## Website upgrade (phase 7)

| Decision | Reason |
|---|---|
| Homepage: two-slide hero → About Mithren Agro → two video cards → Shop by category → Seasonal picks → Combo boxes → browse banner → footer | Requested order. Fresh picks and the in-between sections stay off the homepage |
| *(Reverted: see "Hero restored".)* `HeroSection` was a full-width slider of the two owner-supplied photos (`public/images/home/hero-slide-*.jpg`, 1600×900, real logo on the crate and bag). Copy sits on each photo's calm side (right on the crate, left on the bag; top on phones) over a plain dark gradient. No glass utilities or backdrop blur anywhere in the hero | Replaces the old static hero instead of adding a second one; the liquid-glass overlay is not reintroduced. The previous hero image (`mithren-hero-produce.png`) and `ValueStrip` are no longer used |
| *(Reverted with the slider.)* Slider behaviour: one `setTimeout` per slide keyed to `[running, index]` (manual moves restart it; nothing accumulates; cleared on unmount); pauses on hover, focus inside, hidden tab and the Pause button; no autoplay and no slide/zoom animation with reduced motion; inactive slide is `inert` and `aria-hidden`; arrows, dots, swipe and arrow keys; both images loaded once (first with `priority`) | WCAG 2.2.2 (pause control for moving content), no hidden focusable buttons, no layout shift (fixed heights) |
| *(Reverted with the slider.)* A "Grow with Mithren Agro" bar along the bottom of the hero held Agent Benefits and Investor Opportunities | The brief keeps these homepage entries, but slide 2's button is now "Shop Fresh Produce" (shopping); a bar shown on every slide keeps both entries visible |
| `AboutSection` (three descriptive highlights, no numbers) and a new `/about` page. The supplied About Us reference screenshot was not in the repository, so the layout follows the written description; the page uses the owner's branded crate photo unedited | No invented statistics, credentials or history; company details are marked "to be added" |
| **Product options (variants).** `Product.variants` (`ProductVariant`: id, label, optional unit, price, discounted price, stock) with `variant_type` (`weight`, `pack`, `volume`, `size`) and `default_variant_id`. The product's own unit/price/stock describe the default option, so listings, sorting, filters and facets are unchanged. `lib/variants.ts` resolves a product + option id into a `Selection`; unknown ids resolve to null, never to another option | Each option is priced and stocked on its own; nothing on the backend is implied. In production the seller portal / catalogue API must supply these fields |
| Cart items carry `variant_id`; lines are keyed by `lineKey(product, option)`, so two weights of one product are two lines. `resolveLines` takes price and stock from the option; `CartLine` has `key` and `selection`. Buy now sends `variant_id`; orders snapshot `variant_id`, `variant_label` ("Size M"), the option's unit, price and `category_id` | Every selected option affects the purchase: price, totals, stock blocking, cart, checkout, confirmation, tracking and history |
| Product page: option chips (native radios: arrow keys, screen-reader state), price, pack, stock, total, Add to cart and Buy now all follow the chosen option; out-of-stock options are shown but disabled. Cards: weight/pack products add the listed option (named in the toast); **apparel cards show "Choose size"** and link to the product page | Never add an apparel size the shopper didn't pick. Option changes are local and instant, so they show no loading state |
| Sample options: weights for loose produce, staples and soil bags; packs for bananas and spinach; sizes for apparel (ranges differ per item, some sizes out of stock); single-form items (papaya, jowar, garden compost, combo boxes) have none. No product is sold by volume yet | "Do not assign the same variants to every product" |
| Policies: `/privacy-policy`, `/terms-and-conditions`, `/cancellation-refund-policy`, `/shipping-policy`, `/return-policy` on a shared `PolicyPage` (contents list, draft notice, highlighted placeholders, links to the others). Rules come from `config/policies.ts`: cancellation can be requested until `ready_for_dispatch` (the app's packed status); routine returns only for women's apparel, 10 days from delivery | One source for the pages, the support FAQs and the per-order note, so they cannot disagree. Every page is a draft for review by a qualified Indian lawyer; no clause removes statutory rights |
| `OrderPolicyNote` on confirmation, tracking and account order pages: whether the order can still be cancelled and, once delivered, the return deadline for eligible apparel | Applies the stated rules to real order data. There is no self-service cancellation or return yet, so it points to support |
| Footer: About (with link), Shop, Customer support (Contact Us and FAQs are sections of `/support`, plus My Orders and Order Tracking), Policies, Grow with us | No dead links: every entry opens an existing page or section |

## Hero restored (27 Oct 2026)

| Decision | Reason |
|---|---|
| The two-slide hero was removed and the static hero that preceded it was restored: the committed `HeroSection` from Git (`0c33170`) with the phase-6 changes re-applied by the same edit as before (Investor Opportunities and Agent Benefits buttons, benefits strip without liquid glass). Same image (`mithren-hero-produce.png`), headline, copy, layout and breakpoints as before the slider | Owner request. The pre-slider version was never committed, so Git alone holds the older "Shop Fresh Produce / Meet Our Farmers" hero; re-applying the recorded phase-6 edit reproduces the version that was live before the slider exactly. The "Grow with Mithren Agro" bar went with the slider: the hero buttons are those entries again |
| Slider-only code removed (component logic, progress keyframes). No dependency was added for it, so none was removed. `hero-slide-farm-crate.jpg` stays (About page); `hero-slide-kitchen-bag.jpg` is kept, unused, for later | "Remove slider code; keep the two images" |
| About Mithren Agro made compact: smaller padding and gaps, h2 at text-xl/2xl, 14px description, smaller Learn More, cards with 36–40px icons, icon beside text from lg | Owner request: it must not overpower the hero |

## Homepage and catalogue redesign (29 Oct 2026)

| Decision | Reason |
|---|---|
| Finalised logo (`docs/reference/Mithren_Agro_Finalised_Logo.png`) replaces the old one. The web file `public/images/mithren-agro-logo.png` is exported from the same artwork's transparent master (`docs/reference/Mithren_Agro_Logos/Mithren_Agro_Pvt_Ltd_PNG.png`), only the empty margin trimmed (960×412). `BrandMark` no longer crops or knocks out white | The finalised PNG has an opaque white background; the transparent master is the same artwork, so no filter is needed on the glass header. One logo file, used by the header and footer |
| Header: the category strip (`CategoryNavigation`) and the sample-area picker (`LocationSelector`, `data/delivery-areas.ts`) were removed. The header's second row is the "Deliver to" control (`DeliveryLocationSelector`), directly above the hero | Requested. Category browsing stays in Shop by category, the marketplace filters and the footer |
| Delivery location: Tamil Nadu's 38 districts (`data/tamil-nadu-districts.ts`), searchable combobox in a Radix popover, saved under `mithren.delivery-location`. "Use my current location" asks for permission only when pressed and suggests the district whose headquarters is nearest (within 60 km); the customer confirms it and coordinates are never stored | No reverse-geocoding service or serviceability rules exist, so nothing claims an address was resolved or that a district is served (`lib/delivery-location.ts`) |
| Homepage order: hero → search → Shop by category → Combo offers → Combo boxes → About → videos → banner. The homepage search is `HeaderSearch size="large"`; the header copy hides itself on `/` via `body:has(#home-search)` | One search implementation and one results page (`/products?q=`); no client-side route check, so no layout shift |
| Categories, in order: Spinach, Vegetables, Fruits, Groceries, Oil, Cosmetics, Fancy Items, Women Apparels, Fertilizers (`data/categories.ts`, `categorySlugs`). Spinach moved from Vegetables to its own category. Oil, Cosmetics and Fancy Items have sample listings with icon placeholders (`public/images/placeholders`) until photos are supplied | Requested. No medical, therapeutic, certification or organic claims are made for the new listings |
| Combo boxes are built from catalogue items (`Product.bundle_items`, `lib/bundles.ts`): price = Σ option price × quantity, stock = scarcest item, contents text generated. Still one cart line per box, so the cart model is unchanged. "Combo offers" (3 packs) keep the earlier bundle ids; "Combo boxes" are exactly ₹1,000, ₹5,000 and ₹10,000 at current prices (`tests/bundles.test.ts`) | Advertised price, cart and checkout always agree; no invented discounts (a struck price appears only when an item is itself on sale) |
| Seasonal picks became **Combo Offers** (`ComboOffersSection`); `SeasonalSection` and `BundleCard` were replaced by `ComboCard`. Since 31 Dec 2026 a box is a picture tile: touching it opens a dialog with every product and amount (`lib/combo-items.ts`), and Add to cart is on both. The struck-through price is always the items' own total from the API | Requested |
| Footer ends with "Powered by Shri Pro Craft" linking to https://shriprocraft.com/, same tab like every other link on the site | Requested |

## Hero overlay, combo merge and investor projects (29 Oct 2026, later)

Supersedes the homepage order, header and combo rows of the section above.

| Decision | Reason |
|---|---|
| Page top: announcement bar (full message at every width) → hero. The header is laid over the hero photograph on `/` only, via `body:has(#home-hero)`: no background, fixed height (`h-28` / `lg:h-30`), logo on a frosted chip. It stays in the flow and the hero pulls up by the same amount (`-mt-28` / `lg:-mt-30`); an absolute header would jump to the top of the page because `body` is a flex column. Other pages keep the sticky frosted header | Requested: no separate header band between the announcement and the image. CSS only, so no layout shift and one header component |
| Header layout: logo left; wishlist, cart and account (each on a glass chip) right, with the "Delivery by area" control beneath them; the store search sits between the two on other pages. The location panel opens aligned to the right edge and is portalled, so the hero never clips it | Requested arrangement |
| *(Superseded 31 Dec 2026: the first slide is now `hero-slide-irrigation.jpg`; the crate photo is kept, unused.)* Hero image: owner-supplied `Mithren_Agro_Hero_6K_6000x3375.png`, served from a 2880×1620 JPEG (`public/images/home/mithren-hero-crate.jpg`, 0.7 MB). Phones/tablets: full-bleed band centred on the crate, copy below; from lg the image fills the first screen with a light wash over the field on the left for the copy | The 18.5 MB original is too heavy to serve; next/image resizes the export per viewport |
| Homepage order: hero (+ benefits strip) → About → videos → search → Shop by category → Combo Offers → Investor Opportunities → banner | Requested |
| Shop by category is one horizontally scrolling row (snap, arrow buttons from md via `ScrollArrows`) so the nine cards keep their size (≈ 190px at 1280) instead of shrinking to fit | Requested: do not shrink cards to fit nine across |
| One **Combo Offers** section: the ₹1,000 / ₹5,000 / ₹10,000 boxes lead as price cards, then the three smaller packs as compact cards (`ComboPackCard`). `BundleSection` and the `#bundles` anchor were removed. The ₹5,000 and ₹10,000 boxes are now produce only (vegetables, greens, fruit), still exactly priced (`tests/bundles.test.ts`) | Requested: no duplicate combo sections; budget boxes are produce boxes. Compositions are samples for the business to confirm |
| Footer: categories split into "Shop" (All products + first four) and "More categories" (the rest + Combo offers); copyright, preview notices and "Powered by Shri Pro Craft" in one row | Requested |
| Investor Opportunities: 12 projects, two in each of six domains, and five contribution amounts (₹1,000–₹1,00,000) in `data/investments.ts` (types `types/investment.ts`, helpers `lib/investments.ts`, async `services/investments.ts`). Routes: `/investors` (overview), `/investors/projects`, `/investors/projects/[projectId]`, `/investors/plan` (choose one amount and one project, validate, review). Homepage section `InvestorOpportunitiesSection` | Corrected business concept supplied by the owner |
| Unconfirmed investment facts are `null` and shown as "Awaiting confirmation": every plan duration, project location, plan-to-project eligibility, and whether a plan can be split or plans combined. Project names are labelled placeholders ("Crop Production Project 1"). No rate, return, payout or guarantee exists in the data (`tests/investments.test.tsx`). The brochure's Special Custom Plan is excluded | The brochure is not legible enough to map durations to amounts; nothing may be invented |
| The review step submits nothing: it states that no payment was taken and no investment made, and its next action is the separate Investor Portal (`NEXT_PUBLIC_INVESTOR_PORTAL_URL`, disabled "coming soon" when unset) | There is no investment backend in this repository |

## Investor journey, location and sign-in (2 Nov 2026)

Supersedes the homepage order and the Investor Opportunities section above. Contracts: `docs/BACKEND_CONTRACTS.md`. Portal: `docs/INVESTOR_PORTAL_INTEGRATION.md`.

| Decision | Reason |
|---|---|
| Homepage: hero → About → videos → search → Shop by category → Combo Offers → banner. `InvestorOpportunitiesSection` removed; routes, data and shared cards kept. The hero and footer link to `/investors` | Requested: keep the homepage about shopping |
| `/investors/plan`: amount required, project optional; Continue → review → portal `/projects`. The selection stays in the URL | The portal can't receive an amount, and its code reads only `?project=` and `?next=`. Project ids don't match, so nothing is sent until `portal_project_id` is confirmed |
| Shop by category has no pause control. Hover, focus and touch still hold the row; reduced motion stops it and shows the arrows, by CSS alone | Owner decision. Note: without a visible control, keyboard and touch users can pause only by focusing or pressing the row, which is a WCAG 2.2.2 risk to review before launch |
| Header "Delivering to": device location, saved addresses or district. One `getCurrentPosition` per press, never a watch. Coordinates are stored only on an address the customer saves | A position isn't an address, and permission doesn't mean an address is deliverable |
| `services/geocoding.ts` returns `found`, `not_found`, `unavailable` or `error`. Without a service, the panel says the position was found but not the address, and the form stays blank | An unavailable lookup must never look like a found address |
| Active address under `mithren.delivery-address.active`; checkout preselects: this checkout's choice → active → default → first | Extends the one address book, with no second model |
| `AuthService` has three adapters (`backend`, `development_mock`, `unavailable`). `resolveAuthMode` fails closed: `mock` is refused in production builds, and a failed session check counts as signed out | The UI doesn't change when the backend arrives, and mock sign-in can't reach production |
| Session is the backend's HTTP-only cookie. Nothing stores a token or code. The mock's code is random, in memory, and its marker holds neither | Requested. Google is never simulated: only a session response from the backend signs a customer in |
| Ordering is enforced twice: `CheckoutAuthGate` on both checkout routes, and `canPlaceOrder` inside `OrdersContext.placeOrder` | Every entry point (cart, mini cart, Buy now, typed URL, Back) meets the same check. A frontend check isn't security: the order API must enforce it (`docs/BACKEND_CONTRACTS.md`) |
| Sign-in is separate from the demo account; the marker never allows ordering. `/account` stays a demo (**updated 7 Nov 2026:** My Profile and My Addresses use the real account for a backend customer) | `docs/DEMO_ACCOUNT.md`. Real accounts need the backend |
| **Consequence:** a production build without a backend can't take orders; `/login` and checkout say so | Requested: no unauthenticated orders and no mock in production |

## Investor Opportunities: coming soon (2 Nov 2026, later)

Supersedes the `/investors/plan` row above, and every Investor Portal link in this document.

| Decision | Reason |
|---|---|
| `/investors` is a Coming Soon page: the six domains, no amounts, plans, projects, forms or investment actions. The hero and footer entries stay | Owner decision: customers can't invest yet and nothing may imply they can |
| The portal integration is removed: its URL, `NEXT_PUBLIC_INVESTOR_PORTAL_URL`, `investorPortalDestination`, `portal_project_id` and every link. `tests/storefront-updates.test.tsx` fails if the URL returns to `src/` | Owner decision: the two applications aren't connected |
| The earlier overview, plan and project pages are kept in `src/app/_investor-journey/`, which Next.js does not route. `InvestmentSelector`, the cards, data and services stay. To reuse them, move the pages back under `app/investors` and remove the redirect | Keeps the work without connecting it to the customer journey |
| `next.config.ts` temporarily redirects `/investors/:path+` to `/investors` | Old links and bookmarks can't reach a selection flow |

## Phone sign-in and live account pages (7 Nov 2026)

Contracts: `docs/BACKEND_CONTRACTS.md`. Supersedes the account-menu and `/account` rows above where they differ.

| Decision | Reason |
|---|---|
| Sign-in is by mobile number and a one-time code only. The Email tab is hidden in every mode and Google is a disabled "Coming soon" button with no handler (`src/config/auth.ts`) | Only phone OTP exists on the backend; nothing on screen may look usable before it is connected |
| After a verified code, the frontend calls `GET /auth/session` and signs the customer in only if it returns them | Proves the browser kept the HTTP-only cookie; a verify response alone never signs anyone in |
| A first sign-in without a name asks for one (`NameStep`, `PATCH /customer/profile`), with "Skip for now"; a skipped customer is asked again at the next sign-in. The session is read again after saving or skipping | Decision A6; names are used for orders and deliveries |
| The account menu shows a backend customer's name or number, links to My Profile and My Addresses, and Sign out. Guests in backend mode are told that signing in creates the account; `/register` then points to sign-in instead of the preview form | No separate sign-up exists: the first phone sign-in creates the account |
| My Profile and My Addresses open for a backend customer (`RequireDemoSession allowSignedIn`); the overview, orders, wishlist, settings and tracking stay demo-only and say so | Only the profile and address book APIs exist; nothing unfinished opens for a real customer |
| The development mock still shows its code on screen, is labelled, never asks for a name, and is refused in production builds | Lets the browser journey test (`npm run test:e2e`) run without a backend |

## Conflicts between the references (open)

The development guide states that **the scope wins** where the two disagree. The project owner's instructions take precedence over both.

| # | Topic | Scope says | Dev guide says | Owner / image says | Working resolution |
|---|---|---|---|---|---|
| 1 | Backend | Real full-stack app with persistent data | No backend; everything mock | Frontend only, mock services, no DB/auth/payments now | Mock-only for this repository and phase; service layer kept swappable |
| 2 | Brand | Temporary name "GreenBasket" | — | Mithren Agro | Mithren Agro, configurable |
| 3 | Catalogue | Fruits, vegetables, organic grocery | Placeholder grocery categories | Adds fertilizers and women's apparel | Follow owner; apparel needs size/colour variants rather than weight units — **to confirm before data modelling** |
| 4 | Palette | Bright white/light background, forest green, emerald, sparing lime | Pending image | Modern Sage palette (owner decision) | **Resolved:** Modern Sage, primary `#2E7D32` / hover `#1B5E20`; see `docs/DESIGN_SYSTEM.md` |
| 5 | Routes | `/products/[slug]`, `/account/orders`, `/checkout/success` | `/products/[productId]`, `/orders`, `/order-confirmation` | — | Scope routes (guide defers to scope) |
| 6 | Forms/validation | Zod + React Hook Form recommended | No form libraries | — | **To decide** before checkout work |
| 7 | Login | Required for checkout | Guest checkout assumed; mock Google sign-in proposed | Required before ordering | **Resolved:** sign-in required before ordering; Google is never mocked |
| 8 | Reference image content | No unsupported claims; never fabricate ratings/reviews/certification | Same | Image shows "100% honestly-labelled", "Organic Certified", "10,000+ happy families", "12-hour freshness guarantee", star ratings and named testimonials | Reproduce the layout, but treat these as content slots that need verified data or clear demo labelling — **to confirm** |
| 9 | Payment logos | Razorpay when configured | Payment UI simulated | Image footer shows Razorpay, UPI, Visa, Mastercard, RuPay | Show only as "accepted methods" once confirmed; no real payment |

## Pending before UI work

- Resolve conflicts 3, 6 and 8 above. The full, updated register is in `docs/REQUIREMENTS_REGISTER.md`.
- The shadcn `.dark` palette in `globals.css` is still neutral grey. Dark mode is not in either document, so it is unused and untouched.

## Database-only storefront (24 Dec 2026)

| Decision | Reason |
|---|---|
| *(Superseded 31 Dec 2026: three photos that move on every 3 seconds, `HeroSlides`, still without arrows or dots.)* The hero is one static picture (`mithren-hero-crate.jpg`); no slider, timer, arrows or dots | Owner request |
| "Shop by category" shows the categories switched on in the Super Admin Portal. `CategoryCard`, used for categories and subcategories alike, shows the picture uploaded there or the name alone: no icon, stock photo or placeholder (`categoryPicture` in `src/lib/category-picture.ts` ignores anything under `/images/`) | Owner brief, 26 Dec 2026: pictures come only from the Super Admin |
| The shop is main categories → subcategories → products: `/products` opens with the store's own categories (`isShopFront`), a category with only its subcategories (`openingAisles`), and a subcategory, search or filter with products. Products in no subcategory sit behind an "Other …" tile (`view=other`); a category without subcategories shows its products. Empty categories, subcategories and combo offers say so | No sample data on the storefront. The sample combo packs were deleted |
| `/agent-benefits` is for Agents who introduce investors. Sellers and delivery partners have `/seller-opportunities` and `/delivery-opportunities`, sharing the layout `RolePage.tsx`; the old `/opportunities` redirects to the seller page | One audience per page |
| Combo offers hold groceries, vegetables, fruits and greens; the backend decides (`COMBO_CATEGORIES`) and the storefront shows what it sends. Boxes, their prices and products, the special offer line above them and the "Available for Coimbatore today" line below them are edited in the Super Admin Portal (Promotions > Combo offers) | Owner brief, 28 Dec 2026 (replaces groceries only, 26 Dec) |
| Organic Groceries is now Groceries, `/products?category=groceries`; the old address redirects (`currentCategories` in `src/lib/browse.ts`) and works with a backend from before or after the change | Owner brief, 28 Dec 2026 |
| The hero fills the first window, with leaves down its white left side and four white glass opportunity buttons (`OpportunityStrip`, Button's `glass` variant) along its bottom; About starts below the fold. The footer has the logo at the far left, Customer support, Policies, and five social badges at the far right; behind them, pale mint fades into a drawn paddy field (`scripts/make-footer-field.mjs`) with a `MITHREN AGRO` watermark that the centred copyright and credit lines overlap |
| Final logo: `docs/reference/Mithren_Logo_01.png`, trimmed to `public/images/mithren-agro-logo.png` (1200×643); its leaf “h” is the tab icon. The Super Admin and investor apps use the same files | Owner brief, 28 Dec 2026 | Owner brief, 28 Dec 2026 |
