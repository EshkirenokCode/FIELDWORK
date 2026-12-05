# FIELDWORK acceptance record

5 December 2026, Asia/Makassar. Real environment: https://fieldwork-f030ilkk.myshopify.com/ , Shopify Partner Dev store, USD, English, the published FIELDWORK theme. Real payments are disabled. No orders were placed.

## Executed checks

| Check | Result | Evidence / limit |
| --- | --- | --- |
| Shopify Theme Check | PASS — 0 errors, 0 warnings | Shopify CLI 5.2.1; reports/theme-check.json |
| Local tests | PASS — 14/14 | LiquidJS fixture and shipped JavaScript event harness, not a full browser suite |
| Theme upload / publish | PASS | Original OS 2.0 theme uploaded and published in the Dev store |
| Catalogue | PASS | 8 products, 20 variants; stock 12 except Daypack Graphite and Laptop Sleeve Graphite / 16-inch at 0 |
| Product data | PASS | Six metafield definitions created; values and two colour images assigned to all eight products |
| Available / sold-out choice | PASS, representative variants | Daypack Graphite changes image, shows Sold out and disables purchase; Olive remains available |
| Size-dependent price | PASS | Laptop Sleeve Olive / 16-inch changes price to $56 |
| Structured fit information | PASS | Actual Shopify metafields render named objects and measurements |
| Initials and separate lines | PASS | AB and IG stay as two lines of the same variant; $296 subtotal |
| Cart drawer / page | PASS | Add, quantity change, recalculated subtotal, remove and empty state exercised |
| Stock rejection | PASS | Requested quantity 99 with stock 12. Shopify returned “Only 12 items were added …”; interface showed that message and refreshed the actual bag. Test items removed |
| Duplicate add / failed network | PASS in event harness | One mutation while pending; failure message and button unlock. Network interruption not yet simulated in real Chrome |
| Native filter markup | PASS for configured filters | Availability and Price render from collection.filters |
| Price sorting | PASS | Actual collection ordered $24, $38, $48, $64, $78, $118, $148, $188 |
| Zero results / reset | PASS | Minimum price $200 gives 0 products, clear recovery text and working Clear filters |
| Theme Editor save | PASS | Collection edit heading changed and saved, then verified on storefront as “Start with what you carry.” |
| Information pages | PASS | Four actual pages load; fictional brand, sample care/policies and no real orders clearly stated |
| Image zoom keyboard | PASS, limited | Escape closes zoom and focus returns to Enlarge product image |
| Standard checkout | PASS for entry and summary | Shopify checkout opens, shows both initials and $296. “This store can’t accept payments right now”; Pay now disabled. No address or payment information submitted |
| Portfolio screenshots | CAPTURED | Five actual browser captures, plus a cover crop, in portfolio/ |
| Video walkthrough | RECORDED | Loom recording of actual store and Theme Editor, approx. 3:42; silent, no camera. Link in portfolio/video-link.md. Short final edit pending |

A section-refresh failure was found in the first uploaded theme and corrected. The final script renders cart sections in the cart-page context without forcing a JSON Accept header; the corrected drawer was retested with multiple personalised lines.

## Responsive checks

Chrome on the owner’s Mac; DevTools Responsive mode, no CPU/network throttling. Main routes: /, /collections/all, /products/transit-pack, /cart. Every cell below means documentScrollWidth equals the requested and observed innerWidth. No failed completed image was found. See reports/responsive-checks.json.

| Width | Home | Collection | Product | Cart |
| --- | --- | --- | --- | --- |
| 360 px | PASS | PASS | PASS | PASS |
| 390 px | PASS | PASS | PASS | PASS |
| 768 px | PASS | PASS | PASS | PASS |
| 1024 px | PASS | PASS | PASS | PASS |
| 1440 px | PASS | PASS | PASS | PASS |

These are DOM overflow checks, not a claim of complete visual acceptance at every breakpoint. Visual captures and review covered 390 px and 1440 px; the normal desktop view was also inspected. Lazy images were scrolled into view before final captures. All labels, software-keyboard behaviour and sticky controls still need a full physical-device review. The mobile purchase bar reserves page space; real iPhone safe-area and keyboard testing remain pending.

## Resource measurements

CSS 16,745 bytes (gzip 4,304); JS 9,837 bytes (gzip 3,091). JPEG assets use quality 80 and responsive Shopify CDN widths on product images. No external webfont or third-party storefront runtime is required by this theme. Exact asset sizes: reports/resource-measurements.json.

Calculated sRGB contrast: ink/paper 14.21:1, muted/paper 5.20:1, white/accent 5.43:1, white/monogram 5.65:1. This is a palette calculation, not a WCAG certification.

Lighthouse, PageSpeed, LCP, CLS, INP and TBT have NOT been measured. No score is claimed. Performance audit reports are not yet available.

## Remaining acceptance work

- [ ] Install/configure free official Shopify Search & Discovery for Color and Product type. Configuration is pending.
- [ ] Verify combined Color, Type, Price and Availability filters after that configuration.
- [ ] Check all 20 variant combinations, not only representative available / sold-out / differently priced choices.
- [ ] Full visual review of 360, 768 and 1024 px, four information pages at each width, 200% zoom, landscape and reduced motion.
- [ ] Full keyboard loop and focus visibility in cart, screen-reader names/announcements, physical iPhone Safari and Android Chrome.
- [ ] Real Chrome offline / dropped-response test, stale stock and rapid repeated clicking. Local event tests cover these behaviours only in isolation.
- [ ] Disable JavaScript and exercise native product/cart/filter forms in Shopify.
- [ ] Empty a fit metafield and inspect fallback in Shopify; local rendering test covers the fallback.
- [ ] Test adding/reordering/removing sections and editor section reload hooks beyond the saved heading round trip.
- [ ] Optional test-gateway order and order properties; shipping/tax calculations. Real payments are unnecessary and remain disabled.
- [ ] Lighthouse mobile and desktop with recorded versions, throttling, reports and run counts.
- [ ] Produce a shorter final edit of the recorded walkthrough. The current link is an unedited recording.

## Deliverables

Theme ZIP, source, sample catalogue, owner/setup instructions, English case study and five screenshots are prepared. The protected demo is deployed and the actual interaction walkthrough is available on Loom. The remaining items above are deliberately not represented as passed.
