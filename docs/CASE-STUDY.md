# FIELDWORK — Shopify theme development

Independent portfolio project for a fictional bag and accessories brand.

## Brief

Build a small store that makes it easy to compare bags, check laptop fit and choose a size or colour on desktop and mobile.

## Work

I designed and developed an original Shopify Online Store 2.0 theme with Liquid, JSON templates, CSS and vanilla JavaScript, then configured an eight-product, 20-variant catalogue in a Shopify Dev store.

The product pages use Shopify variants for price, stock and matching colour photography. Dimensions, materials, care and structured “What fits inside” rows are editable product metafields. One backpack supports optional, free initials stored as line item properties. Cart changes use Shopify line keys so different personalisations remain separate.

The home page, comparison blocks and curated accessory recommendations are editable in the Theme Editor. The cart includes a drawer and full page, with stock messages and duplicate-request protection. Checkout uses Shopify’s standard flow. There is no separate backend or customer authentication layer.

The visual direction combines a light background, graphite type, a burnt-orange accent and an asymmetric collection layout. Product images are generated studies based on consistent product masters. Specifications are sample data, not claims about manufactured goods.

## Validation

Theme Check: zero errors or warnings. Fourteen local tests passed. Shopify checks covered personalised cart lines, quantities, totals, removal, stock rejection, sold-out choices, sorting, zero results and a saved Theme Editor change. The four main routes were checked for horizontal overflow at 360, 390, 768, 1024 and 1440 px. Checkout displayed both sets of initials and the correct subtotal; no order or payment was submitted.

Colour/type filter configuration, full device accessibility testing, Lighthouse measurements and a shorter video edit remain pending. See QA.md for boundaries. No sales, conversion gains or customer endorsements are claimed.

## Links

[Shopify demo](https://fieldwork-f030ilkk.myshopify.com/) — password-protected; visitor password available from the owner.

[Recorded Shopify walkthrough](https://www.loom.com/share/97875b8627834352abe0f7a3b5a06b16) — silent, approximately 3 min 42 sec; includes colour selection, initials, cart and a real Theme Editor edit.

[Developer portfolio](https://gulevskii.dev)

Source, uploadable theme, five real browser screenshots and owner instructions accompany this case study.
