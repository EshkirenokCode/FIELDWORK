# FIELDWORK owner guide

This is a fictional demonstration store. Do not remove the demo notice or enable real payment processing for the portfolio version.

## Home page

Online Store → Themes → Customize. Reorder, add or remove Product spotlight, Collection edit, Compare two bags, and Materials and story. Edit headings and descriptions in their settings. Select the featured product and photograph in Product spotlight. The comparison supports two Model blocks; each has a product, capacity, laptop fit and intended use. **Comparison copy is editorial data**: update it when the linked product changes. It does not calculate from product fields automatically.

## Products and variants

Edit title, description, price, stock and media in Products. Color and Size are normal Shopify product options. Assign the matching media to each colour's variants. The combined Colour / size dropdown intentionally keeps the complete combination explicit. A sold-out choice remains visible, while both add buttons are disabled. Missing combinations are not offered.

Upload correctly framed images with complete handles visible. Keep all shots of each colour from the same master product model. This project uses one generated master per product and recoloured versions; it does not claim a full multi-angle physical shoot. The variant gallery and home page reuse those masters. The material detail is a CSS enlargement of the Transit master, not a newly generated construction.

## What fits, specifications and initials

Open a product and scroll to Metafields. Change Short description, Dimensions, Materials and Care. What fits inside stores a JSON array of rows with `item`, `dimensions`, `note`; preserve those three field names and edit their values. The owner changes data in Shopify Admin without changing the theme. Empty fit data gets a clear fallback instead of invented specifications. For laptop sizes check device dimensions rather than screen diagonals.

Enable initials only on Transit Pack. Up to three A–Z letters, optional, no surcharge. The on-page monogram is a placement preview, not a manufacturing proof. Initials become the cart line property `Initials`; differently personalised variants remain separate Shopify cart lines. Fulfilment staff would read the property on the order, but real fulfilment is outside this demonstration.

## Recommendations

Set products separately in Product → Selected accessories, Cart → Bag page, and Theme settings/Bag drawer section. Lists are curated, editable and never preselected purchases. The drawer omits unavailable products and products already in the bag. Clicking a recommendation opens its product so visitors choose the right variant; it does not silently add it.

## Pages

Change the four information pages in Online Store → Pages. Keep their handles unless the corresponding theme links are updated. Shipping, returns and contacts explicitly describe a portfolio demonstration. No invented phone number, operating address or support inbox is included.

## Cart and checkout

The drawer and cart page use Shopify cart data, integer prices from Shopify, and line keys for mutations. Native forms remain the fallback. Do not rename `properties[Initials]`, cart keys or form input names. The checkout button submits Shopify's native cart form. Checkout, shipping rates, tax and payment configuration belong to Shopify Admin and require live platform validation; the local preview does not reproduce them.
