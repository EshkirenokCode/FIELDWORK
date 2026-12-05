# FIELDWORK

A custom Shopify Online Store 2.0 theme for a fictional bag and accessories brand. Built with Liquid, JSON templates, CSS and vanilla JavaScript.

**Independent portfolio project by Ilya Gulevskiy.** The brand, products and specifications are fictional. Real payments are disabled; no sales or commercial results are claimed.

![FIELDWORK home page](portfolio/FIELDWORK-cover.jpg)

[View the Shopify demo](https://fieldwork-f030ilkk.myshopify.com/) · [Watch the walkthrough](https://www.loom.com/share/97875b8627834352abe0f7a3b5a06b16) · [Read the case study](docs/CASE-STUDY.md)

The demo is a password-protected Shopify Dev store. Request the visitor password from the owner.

## What it includes

- An editable home page with a featured product, an asymmetric collection selection, two-model comparison and a material detail section.
- Eight sample products and 20 standard Shopify variants, including sold-out colour and size choices.
- Variant-aware product photography, prices and availability, image zoom, and a mobile purchase bar.
- Dimensions, materials, care and structured **What fits inside** information stored in product metafields.
- Optional, free initials on the Transit Pack. Initials are stored as line item properties; different personalisations remain separate cart lines.
- An Ajax cart drawer and full cart page, with quantity updates, line-key removal, stock messages and protection against repeated pending requests.
- Curated accessory recommendations editable in the Theme Editor.
- Native Shopify collection-filter markup and standard Shopify checkout.

Product imagery consists of generated studies. Each colour uses a consistent product master; the material detail reuses the same Transit Pack image. These are not photographs of manufactured goods.

## Project structure

| Path | Contents |
| --- | --- |
| `theme/` | Uploadable Shopify theme: Liquid, JSON templates, CSS, JavaScript and images |
| `data/` | Sample product CSV, catalogue fixtures, inventory plan, page copy and metafield definitions |
| `docs/` | Setup, owner guide, case study and acceptance checklist |
| `tests/` | Local Liquid-rendering and client-event tests |
| `tools/` | Local preview, Theme Check helpers, measurements and ZIP packaging |
| `portfolio/` | Five real Shopify screenshots, cover crop and video link |
| `reports/` | Recorded checks and their testing conditions |

## Run locally

Requires Node.js 22.12+ and Python 3 for packaging.

```sh
npm install
npm run preview
```

Open `http://127.0.0.1:4173`. The preview renders the theme through a small LiquidJS adapter and uses an in-memory test cart. It is a development fixture; deploy `theme/` to Shopify for the actual storefront.

```sh
npm test
npm run check
npm run snapshots
python3 tools/package.py
```

Packaging creates `dist/FIELDWORK-theme.zip`, a source ZIP and a portfolio ZIP. The theme ZIP contains only the Shopify theme files.

## Install in Shopify

1. Upload the theme ZIP in **Online Store → Themes → Import theme**.
2. Import `data/products.csv`, set USD and English, then assign the supplied Olive and Graphite images to their matching variants.
3. Set inventory using `data/inventory-plan.csv`. This file is a stock plan, not a native inventory-import format.
4. Create the definitions in `data/metafield-definitions.json` and populate the eight files in `data/metafields/`.
5. Create the four information pages from `data/pages.json` and choose products for the home page, comparison and accessory lists in the Theme Editor.

See the [owner guide](docs/OWNER-GUIDE.md) and [detailed setup instructions](docs/SETUP-RU.md).

## Validation and current limits

Shopify Theme Check reports **zero errors and zero warnings**. The local suite has **14 passing tests**. Actual Shopify checks covered personalised cart lines, quantities, removal, stock rejection, sold-out choices, sorting, empty results, a Theme Editor save, and checkout displaying the correct variants and initials.

The four main routes were checked for horizontal overflow at **360, 390, 768, 1024 and 1440 px**. These checks are not a complete physical-device or accessibility audit.

Colour/type filter configuration, a full device and accessibility review, Lighthouse measurements and a shorter video edit remain pending. No PageSpeed score is claimed. See [QA.md](docs/QA.md) for the exact boundaries.

`npm run qa` is a prepared Playwright acceptance runner, not an executed acceptance report. It uses the current cart and should only target a disposable demo environment. If needed, pass the guest password through `FW_STOREFRONT_PASSWORD`; never put credentials in source control.

## Screenshots

[Home](portfolio/01-home.jpg) · [Catalogue](portfolio/02-catalogue.jpg) · [Product](portfolio/03-product.jpg) · [Mobile product](portfolio/04-mobile-product.jpg) · [Personalised cart](portfolio/05-personalised-cart.jpg)

## Author and rights

[Ilya Gulevskiy](https://gulevskii.dev) · [EshkirenokCode](https://github.com/EshkirenokCode)

Source is published for portfolio review. See [LICENSE](LICENSE) for the existing copyright notice. Development dependencies retain their own licences.
