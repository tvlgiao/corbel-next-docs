---
layout: default
title: Shopify content
permalink: /pro/shopify-content/
edition: pro
lead: The metafields, metaobjects, menus, pages and blog the storefront reads from Shopify.
---

Corbel has no theme editor. What the Liquid theme keeps in section settings, Corbel reads from Shopify admin:
metaobjects for sections and site-wide settings, metafields for product and collection extras, and menus, pages and a
blog for the rest. This guide lists everything the storefront reads, then the scripts that set it up for you.

- [Quick start: seed the demo content](#quick-start-seed-the-demo-content)
- [Metaobjects](#metaobjects)
- [Metafields](#metafields)
- [Menus](#menus)
- [Pages](#pages)
- [Blog](#blog)
- [Collections](#collections)
- [Products: selling plans, pre-orders, bundles, gift cards](#products-selling-plans-pre-orders-bundles-gift-cards)
- [Search & Discovery: filters and recommendations](#search--discovery-filters-and-recommendations)
- [Markets and languages](#markets-and-languages)
- [Brand, policies and payment icons](#brand-policies-and-payment-icons)
- [Seed scripts](#seed-scripts)

After you edit content in admin, the storefront shows it once its cache is refreshed: metaobjects, products and
collections through webhooks, everything else through `/api/revalidate`. See
[Getting started]({{ '/pro/getting-started/' | relative_url }}#connect-shopify-webhooks-cache-revalidation).

## Quick start: seed the demo content

To make a store look like <https://corbel-next-chi.vercel.app>, run the seed scripts in this order (details in
[Seed scripts](#seed-scripts)). Use a development or new store: several steps replace menus, policies and existing
content.

```sh
shopify store auth --store your-store.myshopify.com --scopes <scopes listed per script below>

node scripts/corbel/metaobject-definitions.mjs --apply --store your-store.myshopify.com
node scripts/corbel/seed-catalog.mjs --preset corbel --store your-store.myshopify.com --media-dir <dir>
node scripts/corbel/seed.mjs --preset corbel --store your-store.myshopify.com
node scripts/corbel/seed-liquid-demo.mjs --preset corbel --store your-store.myshopify.com
node scripts/corbel/seed-fbt.mjs --store your-store.myshopify.com
node scripts/corbel/seed-demo-products.mjs --store your-store.myshopify.com
node scripts/corbel/publish-language.mjs --locale fr --apply --store your-store.myshopify.com
```

The order follows the scripts' dependencies (definitions before entries, catalog before the steps that read its
products and menus). The repository does not define one canonical order or an npm script for it.

## Metaobjects

All Corbel metaobject types start with `corbel_` and are defined in `scripts/corbel/metaobject-definitions.mjs`
(`DEFINITIONS`). Run that script once with `--apply` to create them with Storefront read access; creating them by hand
means matching every field key and type in that file. They appear in admin under **Content → Metaobjects** as
"Corbel · …".

### Page layouts: `corbel_page`

A `corbel_page` entry holds an ordered list of section entries in its `sections` field.

| `corbel_page` handle          | Used by                                                                                                                     |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `home`                        | The home page (`app/[locale]/page.tsx`). Without it, the home page shows built-in defaults from `lib/sections/defaults.ts`. |
| Same handle as a Shopify page | That page, `/pages/<handle>`: the sections render with the page body. See [Pages](#pages).                                  |

### Section types

Each section type has its own metaobject definition. Most share these fields: `title` (admin label), `eyebrow`,
`heading`, `subheading`, `header_alignment`, `color_scheme` (`scheme-1` to `scheme-6`), `padding_top`,
`padding_bottom` (0–160 px).

| Metaobject type                      | Section                                                                                                                                        | Child entries                                       |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| `corbel_section_hero`                | Hero slideshow (`banner` or `page` layout, fade or slide, autoplay; `overlay_header` makes the header transparent over the first section only) | `corbel_hero_slide`                                 |
| `corbel_section_featured_collection` | Product row or grid from a collection                                                                                                          | —                                                   |
| `corbel_section_featured_product`    | One product with buy buttons                                                                                                                   | —                                                   |
| `corbel_section_image_with_text`     | Image beside text and a button                                                                                                                 | —                                                   |
| `corbel_section_collection_grid`     | Collection tiles                                                                                                                               | —                                                   |
| `corbel_section_editorial_collage`   | Collage of images and quotes                                                                                                                   | `corbel_collage_tile`                               |
| `corbel_section_trust_strip`         | Icon + label strip                                                                                                                             | `corbel_trust_item`                                 |
| `corbel_section_blog_posts`          | Latest articles; `blog_handle` names the blog (blank reads `news`)                                                                             | —                                                   |
| `corbel_section_hotspot`             | Shop the look (image with product pins)                                                                                                        | `corbel_hotspot`                                    |
| `corbel_section_rich_text`           | Heading, body and button                                                                                                                       | —                                                   |
| `corbel_section_testimonials`        | Quotes with ratings                                                                                                                            | `corbel_testimonial`                                |
| `corbel_section_logo_list`           | Logos                                                                                                                                          | `corbel_logo`                                       |
| `corbel_section_newsletter`          | Email sign-up; hidden without an Admin API credential                                                                                          | —                                                   |
| `corbel_section_lookbook`            | Looks with hotspots                                                                                                                            | `corbel_look` (each with `corbel_hotspot`)          |
| `corbel_section_ugc`                 | Community gallery                                                                                                                              | `corbel_ugc_post`                                   |
| `corbel_section_video`               | Uploaded or external video                                                                                                                     | —                                                   |
| `corbel_section_countdown`           | Countdown to `ends_at`                                                                                                                         | —                                                   |
| `corbel_section_before_after`        | Before/after slider                                                                                                                            | —                                                   |
| `corbel_section_promo_tiles`         | Promo tiles                                                                                                                                    | `corbel_promo_tile`                                 |
| `corbel_section_store_locator`       | Store list with search and filters                                                                                                             | `corbel_store`                                      |
| `corbel_section_event_calendar`      | Events                                                                                                                                         | `corbel_event`                                      |
| `corbel_section_press`               | Press mentions                                                                                                                                 | `corbel_press_item`                                 |
| `corbel_section_faq`                 | FAQ with search and a call to action                                                                                                           | `corbel_faq_item`                                   |
| `corbel_section_values`              | Value cards                                                                                                                                    | `corbel_value`                                      |
| `corbel_section_team`                | Team members                                                                                                                                   | `corbel_team_member`                                |
| `corbel_section_material_story`      | Long-form material page (hero, origin, stats, process, care, products)                                                                         | `corbel_material_block`                             |
| `corbel_section_comparison_table`    | Product comparison                                                                                                                             | `corbel_comparison_column`, `corbel_comparison_row` |

An entry of an unknown type in a page's `sections` list is skipped. Each section renders through
`components/sections/render-sections.tsx`.

### Site-wide settings

These are single entries found by type **and** handle. The handles are fixed in code.

| Type                      | Handle                          | What it controls                                                                                                                                                                                                  | Read in                                      |
| ------------------------- | ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| `corbel_announcement_bar` | `announcement-bar`              | Bar above the header. `messages` is a list; a message is plain text (linked to the shared `link`) or `{"text":"…","link":"/path"}`. `rotate_seconds` 3–10 (default 5), `color_scheme`. No messages hides the bar. | `components/announcement-bar/index.tsx`      |
| `corbel_footer`           | `footer`                        | Footer description, "Visit us" block (`visit_heading`, `visit_text` lines, `visit_link_label`/`visit_link_url`), `copyright_text`, `show_newsletter` (default on)                                                 | `components/footer/index.tsx`                |
| `corbel_newsletter_popup` | `newsletter-popup`              | Email popup; off unless `enabled` is true. `trigger` (`delay`, `scroll`, `either`), `delay_seconds`, `scroll_percent`, `dismiss_days`. Hidden without an Admin API credential.                                    | `components/newsletter/newsletter-popup.tsx` |
| `corbel_age_verifier`     | `age-verifier`                  | Age gate; off unless `enabled` is true                                                                                                                                                                            | `components/age-verifier/index.tsx`          |
| `corbel_pdp_story`        | `pdp-story` (`pdp.storyHandle`) | Story band below every product                                                                                                                                                                                    | `app/[locale]/products/[handle]/page.tsx`    |
| `corbel_mega_menu`        | Any (up to 20 entries are read) | Mega menu panel for the `main-menu` item whose title equals `trigger` (case and outer spaces ignored): promo image and ratio, heading, button, featured collection with `featured_count` (0–6) products           | `components/nav/`                            |

### Promo tiles in collection grids: `corbel_promo_tile`

Fields: `image`, `eyebrow`, `heading`, `button_label`, `link`, `color_scheme`, `grid_position` (1-based slot across all
pages). Attach them to a collection through the `corbel.grid_promos` metafield below.

## Metafields

| Owner      | Namespace.key                                                                             | Type                                            | Used for                                                                                                                                                             | Created by                                                   |
| ---------- | ----------------------------------------------------------------------------------------- | ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| Product    | `product.materials`                                                                       | Multi-line text                                 | "Materials" tab                                                                                                                                                      | `metaobject-definitions.mjs`                                 |
| Product    | `product.dimensions`                                                                      | Multi-line text                                 | "Dimensions" tab                                                                                                                                                     | `metaobject-definitions.mjs`                                 |
| Product    | `product.care`                                                                            | Multi-line text                                 | "Care" tab                                                                                                                                                           | `metaobject-definitions.mjs`                                 |
| Product    | `product.shipping`                                                                        | Multi-line text                                 | "Shipping & returns" tab                                                                                                                                             | `metaobject-definitions.mjs`                                 |
| Product    | `product.highlights`                                                                      | List of single-line text                        | Bullet points under the SKU                                                                                                                                          | `metaobject-definitions.mjs`                                 |
| Product    | `custom.size_guide_page`                                                                  | Page reference                                  | "Size guide" dialog, first choice (as Liquid)                                                                                                                        | **Not created by any script**: add the definition by hand    |
| Product    | `product.size_guide`                                                                      | Page reference                                  | "Size guide" dialog when `custom.size_guide_page` is empty                                                                                                           | `metaobject-definitions.mjs`                                 |
| Product    | `custom.size_guide`                                                                       | Rich text (or multi-line text as HTML)          | "Size guide" dialog when neither page reference is set. Last comes the page `pdp.sizeGuide.page` (`size-guide`). Only products with a **Size** option show the link. | **Not created by any script**: add the definition by hand    |
| Product    | `product.page_layout`                                                                     | Single-line text                                | Page layout: `media_left`, `media_right`, `gallery_wide`, `editorial`, `compact`                                                                                     | **Not created by any script**: add the definition by hand    |
| Product    | `custom.fbt_products`                                                                     | List of product references                      | "Frequently bought together" companions                                                                                                                              | `seed-fbt.mjs`                                               |
| Product    | `custom.pair_well_with`                                                                   | Product reference                               | "Pairs well with" product in quick view                                                                                                                              | **Not created by any script**: add the definition by hand    |
| Product    | `shopify--discovery--product_recommendation.related_products` / `.complementary_products` | Product lists                                   | Related and complementary recommendations                                                                                                                            | The Search & Discovery app (`seed-fbt.mjs` also writes them) |
| Collection | `corbel.grid_promos`                                                                      | List of `corbel_promo_tile` references (max 48) | Promo tiles in the collection grid                                                                                                                                   | `metaobject-definitions.mjs`                                 |

For a definition you add by hand (**Settings → Custom data → Products → Add definition**), turn on **Storefronts**
access, or the Storefront API returns nothing for it.

`product.page_layout` sets the layout, but the page skeleton is drawn from `products.layouts` in the config before
the metafield loads. Add the product there too, with the same value, so the loading state matches. See
[Configuration]({{ '/pro/configuration/' | relative_url }}#page-layouts).

### Collection metafield: `corbel.grid_promos`

Collections on the `default` template show these tiles in their grid. A collection with no tiles of its own gets the
built-in "trade program" tile from `lib/collections/templates/index.ts`; see
[Configuration]({{ '/pro/configuration/' | relative_url }}#grid-promos).

## Menus

Create these under **Content → Menus** (in older admins, **Online Store → Navigation**). The handles are fixed in code.

| Menu handle    | Used by                                                                                                                                   | Structure                                                                                                                                                     |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `main-menu`    | Header and menu drawer (`components/nav/index.tsx`); breadcrumbs of the `sidebar-filters` collection template                             | Up to three levels. A top-level item whose title matches a `corbel_mega_menu` entry's `trigger` opens a mega menu; other items with children open a dropdown. |
| `footer`       | Footer columns (`components/footer/index.tsx`)                                                                                            | Each top-level item is a column heading with its child links. Up to 4 columns, or 3 when the `footer` settings entry has a "Visit us" block.                  |
| `categories`   | Category tree rail and breadcrumbs for the `sidebar-tree`, `sidebar-tree-drawer`, `global-sidebar` and `two-sidebar` collection templates | Collection links nested up to three levels                                                                                                                    |
| `demo-layouts` | Breadcrumbs and subcollection tiles for the `hub` and `subgrid` collection templates                                                      | The collection's entry, with child collection links as its tiles                                                                                              |

A missing menu renders as empty, with no error. Menu edits send no webhook: call `/api/revalidate?tag=menus`. A
collection webhook also refreshes menus, since mega menus embed collection images.

## Pages

Shopify pages live at `/pages/<handle>`. A page gets Corbel sections when a `corbel_page` entry has the same handle.
How the page is laid out depends on its first section (`app/[locale]/pages/[handle]/page.tsx`):

| First section                                             | Layout                                                                         | Demo pages                                                                                                           |
| --------------------------------------------------------- | ------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| Hero whose first slide has a heading, or a material story | That section carries the page title; the page body is left out                 | `about`, `trade`, `studio`, `events`, `press`, `materials`, `shipping`, `care-guide`, `size-guide`, `sustainability` |
| Lookbook in slideshow layout                              | The slideshow alone, no header or body                                         | `lookbook`                                                                                                           |
| Another section with a heading, header aligned left       | The section's heading becomes the page header; the body follows that section   | `faq`                                                                                                                |
| Another section with a heading, header centered           | Breadcrumb, then the section with its heading as the page title, then the body | `stores`                                                                                                             |
| Anything else, or no `corbel_page` entry                  | Page title and body, then the sections                                         | Any plain Shopify page                                                                                               |

Special handles:

- **`contact`**: the contact page. It shows the contact form (when Resend is configured; see
  [Getting started]({{ '/pro/getting-started/' | relative_url }}#optional)), a studio card built from the page's rich text section whose
  paragraphs are "Label: value" lines (Address, Hours, Phone, Email), and a quick-answers card from its first rich text
  section with a button. A `corbel_section_rich_text` entry with handle `contact-header` gives the title and intro.
- **`size-guide`**: the fallback size guide (`pdp.sizeGuide.page`).
- **`trade`**: the built-in grid promo links to `/pages/trade`.

## Blog

Blogs live at `/blogs/<handle>`, articles at `/blogs/<handle>/<article>`, tag pages at `/blogs/<handle>/tagged/<tag>`.
The demo blog's handle is `journal`. No code fixes the blog handle: link to your blog from a menu, and set
`blog_handle` on any `corbel_section_blog_posts` entry (blank reads `news`). The tag pill row is off by default
(`blog.tagFilter.isEnabled`). Blog and article edits send no webhook: call `/api/revalidate?tag=blogs&tag=articles`.

## Collections

- **Template**: pick it in `collections.templates` in the config, not in admin. See
  [Configuration]({{ '/pro/configuration/' | relative_url }}#collectionstemplates-which-layout-a-collection-uses).
- **Sort order**: set it in admin, then mirror it in `collections.defaultSortBy`.
- **Cart upsell**: create a collection with handle `cart-upsell` (`cart.upsell.collection`) holding the products the
  cart drawer suggests. It never appears in `/collections`.
- **Sales channels**: publish collections and products to the Headless storefront's channel, or the Storefront API
  cannot see them.

## Products: selling plans, pre-orders, bundles, gift cards

- **Subscriptions**: products with selling plan groups show a purchase-option picker. Selling plans come from a
  subscriptions app (for example Shopify Subscriptions). `seed-liquid-demo.mjs` step S7 creates the demo's
  "Subscribe & save" and "Prepaid 6 months" groups.
- **Pre-orders**: Shopify has no pre-order flag. A one-delivery selling plan whose name or option contains a keyword
  from `pdp.preorder.keywords` (for example "Pre-order") shows as a pre-order, including a "pay today / pay later" note
  when the plan defers part of the price. Create the plan with a pre-order app.
- **Bundles**: products built with Shopify Bundles show "Bundle Includes" and "Available in Bundles" while
  `pdp.bundles.isEnabled` is on.
- **Gift cards**: create a gift card product (**Products → Gift cards → Add gift card product**). Its page shows the
  denominations as a grid and no "You may also like" row. `seed-liquid-demo.mjs` step S6 sets up the demo's `gift-card`
  product.
- **Color swatches**: Corbel reads Shopify's native option-value swatches. `seed-catalog.mjs` sets them from category
  metafields (Color and Pattern).
- **Product tabs**: fill the `product.materials`, `dimensions`, `care` and `shipping` metafields; empty ones are left
  out.

## Search & Discovery: filters and recommendations

- **Filters** on collections and search come from the Storefront API, which serves the filters configured in the
  [Search & Discovery](https://apps.shopify.com/search-and-discovery) app (**Apps → Search & Discovery → Filters**).
  No filters there means no filter panel.
- **Related** ("You may also like") and **complementary** ("Complete the room", and the fallback for "Frequently bought
  together") products come from Shopify's product recommendations. Pin them per product in Search & Discovery
  (**Product recommendations**).
- Search & Discovery edits send no webhook. Filtered and searched results are fetched live, so filter changes show at
  once; cached product pages pick up new recommendations after a product update or `/api/revalidate`
  (`recommendations-<handle>` tag).

## Markets and languages

The storefront's markets are set in code (`lib/i18n/index.ts`, default `en-VN`, `en-CA`, `fr-VN`, `fr-CA`); see
[Configuration]({{ '/pro/configuration/' | relative_url }}#localization-and-markets). In admin:

1. **Settings → Markets**: create a market for each country in `locales` and assign it to the Headless storefront.
2. **Settings → Languages**: add and publish each language. `scripts/corbel/publish-language.mjs` does this for one
   locale.
3. Translate content with **Translate & Adapt** or another translation app. Untranslated content falls back to the
   primary language.

The pickers in the header, footer and drawer show a country or language only while Shopify lists it for the
storefront.

## Brand, policies and payment icons

- **Logo and store name**: **Settings → Brand**. Refresh with the `brand` tag.
- **Policies**: **Settings → Policies**; served at `/policies/<handle>`. Refresh with the `policies` tag.
- **Payment icons**: the footer shows the methods Shopify reports for the store, or Shopify's default marks while the
  gateway reports none.

## Seed scripts

All scripts are in `scripts/corbel/` and run with plain `node` (no package script). They talk to the **Admin API** in
one of two ways (`admin()` in `metaobject-definitions.mjs`):

- **Shopify CLI**: pass `--store your-store.myshopify.com` after `shopify store auth --store … --scopes …`. Calls go
  through `shopify store execute`.
- **Admin token**: set `SHOPIFY_ADMIN_STORE_DOMAIN` and `SHOPIFY_ADMIN_ACCESS_TOKEN` in the environment (for example
  `node --env-file=.env.seed …`). This wins over `--store`. The token needs every scope the script lists.

`SHOPIFY_ADMIN_API_VERSION` overrides the Admin API version (default `2026-10`). Preset content lives in
`scripts/corbel/presets/corbel/` (`catalog.json`, `home.json`, `blog.json`, `liquid-demo.json`, `product-tabs.json`,
`media/`).

| Script                                                                                            | What it does                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | Scopes                                                                                                                            | Destructive?                                                   |
| ------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `metaobject-definitions.mjs`                                                                      | Prints the plan by default. With `--apply`: creates missing `corbel_*` metaobject definitions, adds missing fields and widens choice lists on existing ones, creates the `product.*` tab, `size_guide` and `highlights` metafield definitions and `corbel.grid_promos`.                                                                                                                                                                                                                                                                                                                                                                                                    | `write_metaobject_definitions` (plus metafield definition access)                                                                 | No: never removes or retypes a field                           |
| `seed-catalog.mjs --preset corbel --media-dir <dir>`                                              | Creates the preset's 60 products (variants, stock, images, details, highlights, categories, swatches) and 33 tag-ruled collections, publishes them, creates pages and size-guide links, and **replaces** the `demo-layouts`, `main-menu`, `footer` and `categories` menus. Existing products (by handle) are skipped.                                                                                                                                                                                                                                                                                                                                                      | `write_products`, `write_files`, `write_publications`, `write_inventory`, `write_content`, `write_online_store_navigation`        | **Yes: menus are replaced wholesale**                          |
| `seed.mjs --preset corbel`                                                                        | Uploads `presets/corbel/media`, then upserts the product page story, announcement bar, footer settings, mega menus, newsletter popup, age verifier, the `journal` blog, every section and its children, and the `corbel_page` entries for `home` and the content pages (creating missing Shopify pages). `--only pdp-story`, `--only announcement`, `--only footer`, `--only mega-menus`, or `--only section --section <handle>` limit it.                                                                                                                                                                                                                                 | `write_metaobjects`, `write_files` (plus content access for pages and the blog)                                                   | Overwrites entries with the same handles                       |
| `seed-liquid-demo.mjs --preset corbel [--only S1,S4] [--media-dir <dir>] [--revalidate <origin>]` | Aligns the store with the Liquid demo in steps: S1 `main-menu` and `categories` menus, S2 `footer` menu, S3 collections (sub-collections, `sale`, descriptions, covers; **unpublishes** `frontpage`, `automated-collection`, `hydrogen`, `living-room`, `bedroom`, `dining` from the headless channels), S4 home sections, S5 about page, S6 products (**archives** `selling-plans-ski-wax`, sets the gift card, adds videos), S7 product tabs and selling plan groups, S8 blog and article tags, S9 **shop policies**, S10 pages and their sections, S11 announcement bar and popup. `--revalidate` posts each step's tags to `/api/revalidate` with `REVALIDATE_SECRET`. | Admin access as above; covers products, collections, publications, menus, metaobjects, files, content, policies and selling plans | **Yes: replaces menus and policies, archives and unpublishes** |
| `seed-fbt.mjs`                                                                                    | Creates `custom.fbt_products` and fills it for five demo products; pins Search & Discovery related and complementary products. Missing products are skipped with a warning.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | `write_products`                                                                                                                  | Replaces those products' lists                                 |
| `seed-demo-products.mjs [--only <suffix>]`                                                        | Creates the 13 UNLISTED `demo-product-<suffix>` copies of `linden-modular-sofa` that showcase the product templates in `products.templates`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | As `seed-catalog.mjs`                                                                                                             | No                                                             |
| `publish-language.mjs [--locale fr] [--apply]`                                                    | Lists the shop's languages; with `--apply`, enables and publishes one.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | `read_locales`, `write_locales`                                                                                                   | No                                                             |
| `build-presets.mjs --source <settings_data.json>`                                                 | Developer tool: regenerates `app/presets.css` from the Corbel Liquid theme's `config/settings_data.json`. Talks to no store.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | —                                                                                                                                 | Overwrites `app/presets.css`                                   |

Every store-facing script is written to be re-runnable: entries are upserted by handle, and existing products,
collections and pages are reused.

### Media the repository does not include

`seed-catalog.mjs` needs `--media-dir` with a `<image key>.webp` for every image key in `catalog.json`: the demo's
product photography is not in the repository. Without those files the script cannot create the products.
`seed-liquid-demo.mjs` reads `--media-dir` only for collection covers the store lacks. Section and blog images
(`presets/corbel/media/`, 43 files) are included.
