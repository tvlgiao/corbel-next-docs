---
layout: default
title: Configuration
permalink: /pro/configuration/
edition: pro
lead: Every setting in lib/config/index.ts, its default and what it changes.
---

Corbel's storefront settings live in one object, `shopConfig`, in `lib/config/index.ts`. Its type, with a comment on
every key, is `ShopConfig` in `lib/config/types.ts`. Server and client code read it directly, so a change takes effect
on the next build and deploy.

Keys appear below by area. "Default" is the value Corbel ships with, which is the demo store's setup.

- [Site](#site)
- [Theme](#theme)
- [Header, footer and mobile tab bar](#header-footer-and-mobile-tab-bar)
- [Localization and markets](#localization-and-markets)
- [Collections](#collections)
- [Products](#products)
- [Product page (`pdp`)](#product-page-pdp)
- [Cart](#cart)
- [Search](#search)
- [Blog](#blog)
- [Customer accounts, analytics and platform features](#customer-accounts-analytics-and-platform-features)

## Site

| Key                | Default                                                                                       | What it does                                                                                                                                                                                                                          |
| ------------------ | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `site.name`        | `"Corbel"`                                                                                    | Store name in titles, metadata and Schema.org data                                                                                                                                                                                    |
| `site.description` | `"Furniture and home objects in solid oak, tanned leather, and Belgian linen."`               | Default meta description                                                                                                                                                                                                              |
| `site.url`         | `https://$VERCEL_PROJECT_PRODUCTION_URL`, else `http://localhost:3000`                        | Canonical origin for canonicals, Open Graph, the sitemap and `/llms.txt`. Set a literal URL when you host outside Vercel.                                                                                                             |
| `site.socialLinks` | Instagram, Pinterest, TikTok, Facebook, X, YouTube (each pointing at the network's home page) | Footer icons, in display order. Each entry is `{ platform, url }`; `platform` is one of `facebook`, `github`, `instagram`, `linkedin`, `pinterest`, `tiktok`, `x`, `youtube`. An empty list hides the row. **Replace the demo URLs.** |

## Theme

| Key                    | Default        | What it does                                                                                                                                                                                                                                 |
| ---------------------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `theme.preset`         | `"corbel"`     | Visual preset from the Liquid theme: colors, fonts and button style. One of `bisque`, `corbel`, `neroli`, `savile`. Sets `data-preset` on `<html>` and picks the font pair in `app/fonts.ts`. See [Customization]({{ '/pro/customization/' | relative_url }}#presets). |
| `theme.darkModeToggle` | `true`         | Light/dark switch in the header and menu drawer. Without it the page still follows the system preference.                                                                                                                                    |
| `theme.saleBadge`      | `"percentage"` | Product card sale badge: `"percentage"` shows the saving (`-25%`), `"text"` shows the word "Sale" (as the Bisque and Savile Liquid presets do).                                                                                              |

## Header, footer and mobile tab bar

Color schemes are `scheme-1` to `scheme-6`, defined in `app/corbel-theme.css` (Corbel preset) and `app/presets.css`
(other presets and dark mode). See [Customization]({{ '/pro/customization/' | relative_url }}#color-schemes).

| Key                      | Default      | What it does                                                                                                                |
| ------------------------ | ------------ | --------------------------------------------------------------------------------------------------------------------------- |
| `header.colorScheme`     | `"scheme-1"` | Scheme of the header bar. Its dropdown, mega menu and market panels keep this scheme when a hero turns the bar transparent. |
| `footer.colorScheme`     | `"scheme-4"` | Scheme of the footer. The spacer under the footer for the mobile tab bar uses it too.                                       |
| `bottomNav.isEnabled`    | `true`       | The mobile tab bar (768px and narrower): Home, Search, Cart, and Account when sign-in is on.                                |
| `bottomNav.hideOnScroll` | `true`       | Slides the tab bar away while the shopper scrolls down.                                                                     |

The header's menu, mega menus, announcement bar and footer content come from Shopify; see
[Shopify content]({{ '/pro/shopify-content/' | relative_url }}#menus).

## Localization and markets

| Key                     | Default   | What it does                                                                                                               |
| ----------------------- | --------- | -------------------------------------------------------------------------------------------------------------------------- |
| `localization.country`  | `"VN"`    | Default market country, sent to Shopify as `@inContext(country:)`. Prices and currency come from Shopify for this country. |
| `localization.language` | `"EN"`    | Default content language, sent as `@inContext(language:)`.                                                                 |
| `localization.locale`   | `"en-US"` | Formatting locale only (numbers, dates, sorting). It does not pick a market.                                               |

The market list itself is **not** in `shopConfig`. It is in `lib/i18n/index.ts`:

```ts
export const locales = ["en-VN", "en-CA", "fr-VN", "fr-CA"] as const;
export const defaultLocale: Locale = "en-VN";
```

`getCountryCode` and `getLanguageCode` in the same file accept only `VN`/`CA` and `EN`/`FR` and throw for anything else.
To sell in your own markets:

1. Edit `locales` to the `language-COUNTRY` pairs you sell in, and `defaultLocale` to your main one.
2. Widen the country and language checks in `getCountryCode` and `getLanguageCode` to match.
3. Set `localization.country` and `localization.language` to the default market.
4. Set up the markets and languages in Shopify (see [Shopify content]({{ '/pro/shopify-content/' | relative_url }}#markets-and-languages)).

How it works: public URLs stay clean (no `/fr-CA/` prefix). `proxy.ts` reads the `NEXT_LOCALE` cookie
(`language-COUNTRY`), rewrites the request to `app/[locale]/`, and 308-redirects a typed locale prefix back to the clean
path. It never reads `Accept-Language`. The header, footer and drawer pickers offer only the countries and languages
Shopify lists for the storefront (`availableCountries`, `availableLanguages`). Switching language changes Shopify
content; untranslated content falls back to the primary language, and the storefront's own labels stay English.

## Collections

### `collections.templates`: which layout a collection uses

The Liquid theme picks a collection's layout from its template suffix (`collection.<suffix>.json`). The Storefront API
does not expose template suffixes, so Corbel names them in the config: a map from template name to collection handles.
A collection that is not listed uses `default`. The templates are defined in `lib/collections/templates/index.ts`.

| Template              | Filters                        | Columns (desktop, without a filter column) | Side menu (tree rail) | Breadcrumb menu    | Grid promos     | Subcollection tiles      |
| --------------------- | ------------------------------ | ------------------------------------------ | --------------------- | ------------------ | --------------- | ------------------------ |
| `default`             | Drawer                         | 4                                          | None                  | Home › Collections | Yes (see below) | No                       |
| `grid`                | Drawer                         | 4                                          | None                  | Home › Collections | No              | No                       |
| `sidebar-filters`     | Column on the left, from 990px | 3                                          | None                  | `main-menu`        | No              | No                       |
| `sidebar-tree`        | Column on the left             | 3                                          | `categories`          | `categories`       | No              | No                       |
| `sidebar-tree-drawer` | Drawer                         | 4                                          | `categories`          | `categories`       | No              | No                       |
| `global-sidebar`      | Drawer                         | 3                                          | `categories`          | `categories`       | No              | No                       |
| `two-sidebar`         | Column on the right            | 3                                          | `categories`          | `categories`       | No              | No                       |
| `hub`                 | Drawer                         | 4                                          | None                  | `demo-layouts`     | No              | Only tiles, no products  |
| `subgrid`             | Drawer                         | 4                                          | None                  | `demo-layouts`     | No              | Tiles above the products |

- **Breadcrumb menu**: the trail is the ancestors of the first link to the collection in that menu, searched three
  levels deep. A collection not in the menu reads Home › Collections.
- **Subcollection tiles** (`hub`, `subgrid`): the collection links nested under this collection's entry in the
  breadcrumb menu (`demo-layouts` for both), shown as tiles. Only plain `/collections/<handle>` links count.
- The menu handles (`categories`, `main-menu`, `demo-layouts`) are fixed in `lib/collections/templates/index.ts`.
  Create menus with those handles in Shopify, or edit the file.

Default:

```ts
templates: {
  grid: ["demo-layout-grid"],
  hub: ["demo-hub"],
  "sidebar-filters": ["demo-layout-sidebar-filters"],
  subgrid: ["demo-subgrid"],
  "sidebar-tree": ["cat-furniture", "demo-layout-sidebar-tree", "cat-home", "decor", /* … every category */],
  "sidebar-tree-drawer": ["demo-layout-sidebar-tree-drawer"],
  "global-sidebar": ["demo-layout-global-sidebar"],
  "two-sidebar": ["demo-layout-two-sidebar"],
},
```

Example: put your `sofas` and `chairs` collections on the left filter column with the category tree:

```ts
templates: {
  "sidebar-tree": ["sofas", "chairs"],
},
```

### `collections.defaultSortBy`: each collection's admin sort order

Shopify sorts a collection by the order chosen in admin (**Products → Collections → the collection → Sort**), but the
Storefront API does not say which order that is. Corbel needs it to label the sort menu's first option and to avoid
listing the same order twice. Map each collection handle to its admin sort:

| Value                                            | Menu label                       |
| ------------------------------------------------ | -------------------------------- |
| `manual` (the fallback for unlisted collections) | Featured                         |
| `best-selling`                                   | Best selling                     |
| `relevance`                                      | Most relevant                    |
| `title-ascending` / `title-descending`           | Alphabetically, A-Z / Z-A        |
| `price-ascending` / `price-descending`           | Price, low to high / high to low |
| `created-ascending` / `created-descending`       | Date, old to new / new to old    |

Example: `defaultSortBy: { "new-arrivals": "created-descending", sale: "best-selling" }`. Corbel ships with every demo
collection mapped; **replace the map with your own handles.** `/collections/all` opens A–Z when no sort is picked.

### Other collection keys

| Key                                | Default | What it does                                                                                                                                                         |
| ---------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `collections.gridPromos.isEnabled` | `true`  | Promo tiles inside the product grid. Hidden while filters apply.                                                                                                     |
| `collections.hiddenHandles`        | `[]`    | Collections left off `/collections`, the sitemap and `/llms.txt` (for internal collections). The cart upsell collection (`cart.upsell.collection`) is always hidden. |
| `collections.loadMoreHandles`      | `[]`    | Collections that load more products as the shopper scrolls. Every other collection pages by number, as the Liquid templates do.                                      |

Collections show 24 products a page (`PRODUCTS_PER_PAGE` in `lib/collections/index.ts`). The Storefront API returns at
most 250 products a request, so numbered pages stop at page 10. `/collections` shows 12 collections a page, A–Z.

### Grid promos

A collection's promo tiles come from, in order:

1. Nothing, when its template has no promo blocks (every template except `default`), or when
   `collections.gridPromos.isEnabled` is `false`.
2. The collection's `corbel.grid_promos` metafield (a list of `corbel_promo_tile` entries), when it has any. Each
   tile's `grid_position` is its 1-based slot across all pages (1 = before the first product).
3. Otherwise the `default` template's built-in tile: **"The trade program"**, linking to `/pages/trade`, in slot 5,
   with its photo taken from the `corbel_section_image_with_text` entry `trade-audience`. This tile is hard-coded as
   `TRADE_PROGRAM_PROMO` in `lib/collections/templates/index.ts`. **If your store has no trade program, edit or remove
   it there**, or give every default-template collection its own `grid_promos`.

See [Shopify content]({{ '/pro/shopify-content/' | relative_url }}#collection-metafield-corbelgrid_promos) for the metafield.

## Products

### Page layouts

A product page uses one of five layouts (Liquid's product section `page_layout`):

| Layout                  | Look                                            |
| ----------------------- | ----------------------------------------------- |
| `media_left` (fallback) | Media on the left, product info on the right    |
| `media_right`           | Media on the right, product info on the left    |
| `gallery_wide`          | Gallery across the page, info centered below it |
| `editorial`             | The wide gallery, full bleed                    |
| `compact`               | Gallery and info in one centered 720px column   |

A product's layout is the first of these that is set:

1. Its template's `pageLayout` in `products.templates` (below).
2. Its `product.page_layout` metafield (`media_left`, `media-right`, `layout-gallery-wide` and similar spellings are
   accepted; an unknown value is ignored).
3. Its entry in `products.layouts`.
4. `media_left`.

`products.layouts` maps a product handle to a layout. It exists because the page skeleton is drawn before the product
(and its metafield) loads: list a product here with the same value as its metafield so the loading state matches the
page. Default:

```ts
layouts: {
  "linden-modular-sofa": "editorial",
  "oak-coffee-table": "media_right",
  "pebble-side-table": "compact",
  "velvet-curve-sofa": "gallery_wide",
},
```

### Product templates (`products.templates`) and gallery modes

`products.templates` stands in for Liquid's `product.<suffix>.json` templates, which the Storefront API cannot read.
It maps a product handle to a `ProductTemplate` (`lib/product/types.ts`):

| Field             | Values                                                                                                           | Default when unset                |
| ----------------- | ---------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| `pageLayout`      | A page layout above. Wins over the `product.page_layout` metafield.                                              | See [Page layouts](#page-layouts) |
| `galleryLayout`   | `stacked`, `grid`, `mosaic`, `carousel`, `spotlight`, `thumbnails_bottom`, `thumbnails_left`, `thumbnails_right` | `pdp.gallery.layout`              |
| `galleryRatio`    | A CSS ratio string, for example `"1 / 1"`, `"3 / 4"`, `"16 / 9"`                                                 | `"4 / 5"`                         |
| `galleryAutoplay` | Seconds between slides; carousel only                                                                            | No autoplay                       |
| `thumbnailSize`   | `sm`, `md`, `lg`                                                                                                 | `md`                              |
| `zoom`            | `lightbox`, `hover_magnify`                                                                                      | `lightbox`                        |
| `swatches`        | `false` turns color swatches off                                                                                 | Swatches on                       |

Gallery modes (desktop): `stacked`, `grid` and `mosaic` show every image at once; `carousel` shows one image at a time
with arrows; `spotlight` shows one main image with a floating rail; `thumbnails_bottom`, `thumbnails_left` and
`thumbnails_right` show one main image with a thumbnail rail.

The shipped map holds the demo's showcase products (`demo-product-gallery-carousel`, `demo-product-ratio-square`, …),
created by `scripts/corbel/seed-demo-products.mjs`. On your own store, remove them and add your products. Example:

```ts
templates: {
  "walnut-lounge-chair": {
    galleryLayout: "thumbnails_left",
    galleryRatio: "1 / 1",
    pageLayout: "media_right",
    zoom: "hover_magnify",
  },
},
```

## Product page (`pdp`)

| Key                                   | Default                                                                                | What it does                                                                                                                                                                                                             |
| ------------------------------------- | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `pdp.gallery.layout`                  | `"stacked"`                                                                            | Desktop gallery for products whose template sets none. Values as `galleryLayout` above.                                                                                                                                  |
| `pdp.buyItNow.isEnabled`              | `true`                                                                                 | "Buy it now" button beside Add to cart (product page, quick shop, featured product section).                                                                                                                             |
| `pdp.quantityPicker.isEnabled`        | `true`                                                                                 | Quantity stepper beside the buy buttons.                                                                                                                                                                                 |
| `pdp.stockCounter.isEnabled`          | `true`                                                                                 | "Only N left" under the buy buttons. Needs the `unauthenticated_read_product_inventory` Storefront permission; without it the line stays hidden.                                                                         |
| `pdp.stockCounter.threshold`          | `5`                                                                                    | Show the counter when a variant has between 1 and this many in stock.                                                                                                                                                    |
| `pdp.bundles.isEnabled`               | `true`                                                                                 | Reads bundle components and parents (Shopify Bundles) and shows "Bundle Includes" / "Available in Bundles". Turn off if you sell no bundles; it also drops those fields from the product query.                          |
| `pdp.preorder.keywords`               | `pre-order`, `preorder`, `pre order`, and German, French, Spanish, Italian equivalents | Shopify has no pre-order flag. A one-delivery selling plan whose name, option name or option value contains one of these (ignoring case, spaces and hyphens) is shown as a pre-order. An empty list turns detection off. |
| `pdp.complementaryProducts.isEnabled` | `true`                                                                                 | "Complete the room": Shopify's complementary recommendations (set in the Search & Discovery app).                                                                                                                        |
| `pdp.relatedProducts.isEnabled`       | `true`                                                                                 | "You may also like": Shopify's related recommendations. Not shown on gift cards.                                                                                                                                         |
| `pdp.recentlyViewed.isEnabled`        | `true`                                                                                 | "Recently viewed" row, stored in the shopper's browser.                                                                                                                                                                  |
| `pdp.fbt.isEnabled`                   | `true`                                                                                 | "Frequently bought together". Products come from the `custom.fbt_products` metafield, else complementary recommendations, else (with `fallbackToRelated`) related recommendations.                                       |
| `pdp.fbt.heading`                     | `"Frequently bought together"`                                                         | Section heading.                                                                                                                                                                                                         |
| `pdp.fbt.productsCount`               | `3`                                                                                    | Companions shown.                                                                                                                                                                                                        |
| `pdp.fbt.autoSelect`                  | `true`                                                                                 | Companions that are for sale start checked.                                                                                                                                                                              |
| `pdp.fbt.fallbackToRelated`           | `true`                                                                                 | Fall back to related recommendations when the metafield and complementary list are empty.                                                                                                                                |
| `pdp.sizeGuide.page`                  | `"size-guide"`                                                                         | Handle of the Shopify page a product with a **Size** option links to when it has no size guide metafield (`custom.size_guide_page`, `product.size_guide`, `custom.size_guide`). `null` turns the fallback off.           |
| `pdp.storyHandle`                     | `"pdp-story"`                                                                          | Handle of the `corbel_pdp_story` metaobject shown as a band below every product. `null` hides it.                                                                                                                        |
| `pdp.taxesIncluded`                   | `false`                                                                                | Mirror of **Settings → Taxes and duties → "Include sales tax in product price"**, which the Storefront API does not expose. Words the tax note under prices and in the cart. **Set it to match your store.**             |

## Cart

| Key                              | Default         | What it does                                                                                                                                                       |
| -------------------------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `cart.freeShipping.isEnabled`    | `false`         | Free shipping progress bar in the cart.                                                                                                                            |
| `cart.freeShipping.amount`       | `500`           | Threshold, in `currencyCode`. Match your free shipping rate in Shopify.                                                                                            |
| `cart.freeShipping.currencyCode` | `"USD"`         | Currency of the threshold. A cart in another currency shows no bar.                                                                                                |
| `cart.upsell.isEnabled`          | `true`          | Product suggestions in the cart drawer.                                                                                                                            |
| `cart.upsell.collection`         | `"cart-upsell"` | Collection the suggestions come from; when it is empty or missing, the catalog. This collection is always hidden from `/collections`, the sitemap and `/llms.txt`. |
| `cart.giftWrap.isEnabled`        | `true`          | "Gift wrap" checkbox in the cart. It sets the cart attribute `Gift wrap: Yes`, which appears on the order; it adds no charge.                                      |
| `cart.note.isEnabled`            | `true`          | Order note field in the cart.                                                                                                                                      |

## Search

| Key                   | Default                                                               | What it does                                                                                                                                                                          |
| --------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `search.isEnabled`    | `true`                                                                | Search icon and search modal in the header.                                                                                                                                           |
| `search.popularTerms` | `["Sofas", "Lighting", "Ceramics", "Linens", "New arrivals", "Sale"]` | "Try searching for" chips under an empty search and a search with no results; the empty search panel shows the first four. An empty list hides them. **Replace with your own terms.** |

Search results sort only by relevance and price: the Storefront `search` query supports nothing else.

## Blog

| Key                        | Default | What it does                                                                                                                      |
| -------------------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `blog.tagFilter.isEnabled` | `false` | Pill row of every article tag above the blog grid (Liquid's `enable_tag_filter`). Tag pages live at `/blogs/<blog>/tagged/<tag>`. |

## Customer accounts, analytics and platform features

| Key                                   | Default            | What it does                                                                                                                                                                 |
| ------------------------------------- | ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `auth.isEnabled`                      | `true`             | Customer accounts through the Customer Account API. Needs three environment variables; see [Getting started]({{ '/pro/getting-started/' | relative_url }}#customer-accounts).                          |
| `analytics.shopify.isEnabled`         | `true`             | Shopify analytics events.                                                                                                                                                    |
| `analytics.shopify.consent.isEnabled` | `true`             | Shopify's Customer Privacy consent handling.                                                                                                                                 |
| `analytics.shopify.consent.mode`      | `"default-banner"` | `default-banner` shows Shopify's banner and a "Cookie preferences" button in the footer; `custom-banner` and `no-banner` are Hydrogen's other modes.                         |
| `analytics.vercel.isEnabled`          | `false`            | Vercel Web Analytics.                                                                                                                                                        |
| `analytics.speedInsights.isEnabled`   | `false`            | Vercel Speed Insights.                                                                                                                                                       |
| `shopify.webmcp.isEnabled`            | `false`            | Registers Shopify's WebMCP tools in the browser.                                                                                                                             |
| `redirects.shopifyNotFound.isEnabled` | `false`            | On a missing product, collection, page or article, follow a Shopify URL redirect (**Online Store → Navigation → URL Redirects**) with a 301 instead of showing the 404 page. |
| `agent.isEnabled`                     | `false`            | Shop Agent chat drawer (Eve). Every message can cost model charges; read the upstream [Shop Agent guide](https://vercel.shop/docs/anatomy/agent) and turn on `botid` first.  |
| `botid.isEnabled`                     | `false`            | Vercel BotID. It protects only the Shop Agent session routes (`lib/botid/index.ts`).                                                                                         |
| `botid.checkLevel`                    | `"basic"`          | `basic` or `deepAnalysis`.                                                                                                                                                   |

Changing any of these needs a redeploy.
