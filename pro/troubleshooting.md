---
layout: default
title: Troubleshooting
permalink: /pro/troubleshooting/
edition: pro
lead: Fix a build that fails, a page that does not update, an empty menu or a missing feature.
---

Problems you are likely to meet, with their cause in the code and the fix. For more detail on any Shopify API call,
set `DEBUG_SHOPIFY=1` and read the server log: every operation is logged with its timing, and partial GraphQL errors
are logged as "Storefront API returned partial errors" with the operation name.

- [Build and startup](#build-and-startup)
- [Content does not update](#content-does-not-update)
- [Something is missing on the page](#something-is-missing-on-the-page)
- [Collections and products look wrong](#collections-and-products-look-wrong)
- [Markets, languages and prices](#markets-languages-and-prices)
- [Customer accounts](#customer-accounts)
- [Seed scripts](#seed-scripts)

## Build and startup

**`Missing required Shopify environment variables: …. See .env.example.`**
`lib/config/server.ts` checks `NEXT_PUBLIC_SHOPIFY_SHOP_ID`, `NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN` and
`NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN` on `next dev`, `next build` and `next start`. Set them in `.env.local` locally, or
in the Vercel project's environment variables (for every environment you deploy: Production, Preview).

**`Enabled auth requires: CUSTOMER_ACCOUNT_SESSION_SECRET, …`**
Corbel ships with `auth.isEnabled: true`, unlike the upstream template, whose README says customer authentication is
off by default. Either set the three customer account variables
([Getting started]({{ '/pro/getting-started/' | relative_url }}#customer-accounts)) or set `auth.isEnabled` to `false` in
`lib/config/index.ts`.

**Every page fails with a Storefront API error (401/403, "access denied")**
The token is not a **public** Storefront API token, or it belongs to another store. Use the Headless storefront's
public access token, not its private token or an Admin API (`shpat_…`) token, and check that
`NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN` is the matching `.myshopify.com` domain.

**`pnpm install` or the build uses the wrong Node.js**
Corbel needs Node 26 (`engines.node`) and pnpm 12 (`packageManager`). Locally, use the version in `.nvmrc`; on Vercel,
set the Node.js version in project settings.

**An image from outside Shopify does not load**
`next.config.ts` allows remote images from `cdn.shopify.com` only. Upload media to Shopify (**Content → Files**), or
add the host to `images.remotePatterns`.

## Content does not update

Corbel caches Shopify data until something invalidates it (`cacheLife("max")` with cache tags).

**Product, collection or section edits never appear**
Webhooks are not connected. Check that:

1. `SHOPIFY_WEBHOOK_SECRET` is set in the deployment. Without it, `POST /api/webhooks/shopify` answers 404.
2. Shopify has webhooks for the `products/*`, `collections/*` and `metaobjects/*` topics pointing at
   `https://<your-domain>/api/webhooks/shopify`, in JSON format.
3. The secret matches. A 401 with "Invalid Shopify webhook signature" in the log means it does not. Webhooks created in
   **Settings → Notifications → Webhooks** are signed with the secret shown on that page; webhooks an app creates are
   signed with the app's client secret.

Shopify's webhook delivery log (in the webhook's settings, or the app's dashboard) shows failed deliveries.

**Menu, page, policy, blog or article edits do not appear**
Shopify sends no webhook for these. Set `REVALIDATE_SECRET` and call `/api/revalidate` with the right tags (for example
`tag=menus`, `tag=pages`, `tag=policies`, `tag=blogs&tag=articles`). See
[Getting started]({{ '/pro/getting-started/' | relative_url }}#content-without-a-webhook-apirevalidate). `/api/revalidate` answers 404 while
`REVALIDATE_SECRET` is unset.

**A Search & Discovery change (filters, pinned recommendations) does not show**
Filtered and searched results are fetched live, so filter changes show at once. Product pages cache their
recommendations: refresh with `tag=recommendations-<handle>` or by saving the product.

**The shop logo or name did not change**
Refresh with `tag=brand`.

## Something is missing on the page

| Symptom                                                   | Cause                                                                                                                                                      | Fix                                                                                                                                                                                      |
| --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Header or footer menu is empty                            | No menu with the handle `main-menu` / `footer`, the Storefront token lacks navigation access, or the menu is cached                                        | Create the menus ([Shopify content]({{ '/pro/shopify-content/' | relative_url }}#menus)); check the token's permissions; call `/api/revalidate?tag=menus`. A menu read that fails renders as empty, with no error. |
| Mega menu does not open                                   | No `corbel_mega_menu` entry whose `trigger` equals the `main-menu` item's title                                                                            | Match the `trigger` text to the item title (case and outer spaces are ignored)                                                                                                           |
| Home page shows "Designed for living" placeholder content | No `corbel_page` entry with handle `home`; the page falls back to `lib/sections/defaults.ts`                                                               | Create the definitions and entries ([Shopify content]({{ '/pro/shopify-content/' | relative_url }}#metaobjects)), or run `seed.mjs`                                                                                |
| Home page errors after creating metaobjects               | The token lacks metaobject access, or a definition lacks Storefront access                                                                                 | Turn on the metaobjects permission; create definitions with `metaobject-definitions.mjs --apply` (it sets `PUBLIC_READ`)                                                                 |
| A section entry does not render                           | Its type is not one Corbel knows (unknown types are skipped), or it is not in the `corbel_page`'s `sections` list                                          | Use a `corbel_section_*` type; add the entry to the page                                                                                                                                 |
| Announcement bar missing                                  | No `corbel_announcement_bar` entry with handle `announcement-bar`, or its `messages` list is empty                                                         | Create it with at least one message                                                                                                                                                      |
| Newsletter form, section, popup and blog sign-up missing  | No Admin API credential                                                                                                                                    | Set `SHOPIFY_ADMIN_ACCESS_TOKEN` (or the client ID and secret) with `read_customers` and `write_customers`                                                                               |
| Newsletter popup never shows (credential set)             | The `newsletter-popup` entry is missing or `enabled` is false, or the shopper dismissed it (`dismiss_days`)                                                | Enable the entry; test in a private window                                                                                                                                               |
| Contact form or back-in-stock form missing                | Resend is not configured                                                                                                                                   | Set all three of `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`                                                                                                              |
| "Only N left" never shows                                 | `pdp.stockCounter` is off, no variant has 1 to `threshold` in stock, or the token lacks `unauthenticated_read_product_inventory` (the read fails silently) | Turn on the inventory permission; check the threshold                                                                                                                                    |
| Product page story band missing                           | No `corbel_pdp_story` entry with the handle in `pdp.storyHandle` (`pdp-story`), or it has no heading, text or image                                        | Create it, or set `pdp.storyHandle` to `null` to stop looking                                                                                                                            |
| "Size guide" link leads to a 404                          | The product has a Size option, no `product.size_guide`, and the fallback page `size-guide` does not exist                                                  | Create the page, set the metafield, or set `pdp.sizeGuide.page` to `null`                                                                                                                |
| "Frequently bought together" is empty                     | No `custom.fbt_products`, no complementary products, and (with `fallbackToRelated`) no related products                                                    | Fill `custom.fbt_products` (`seed-fbt.mjs` creates the definition) or pin recommendations in Search & Discovery                                                                          |
| No filters on collections or search                       | No filters set in the Search & Discovery app                                                                                                               | Add filters in **Apps → Search & Discovery → Filters**                                                                                                                                   |
| Cookie preferences link missing in the footer             | Consent mode is not `default-banner`                                                                                                                       | See `analytics.shopify.consent` in [Configuration]({{ '/pro/configuration/' | relative_url }}#customer-accounts-analytics-and-platform-features)                                                                   |
| A product or collection 404s although it exists           | It is not published to the Headless storefront's sales channel                                                                                             | Publish it to that channel                                                                                                                                                               |

## Collections and products look wrong

**Every collection shows a "The trade program" tile linking to `/pages/trade`**
That is the `default` collection template's built-in promo (`TRADE_PROGRAM_PROMO` in
`lib/collections/templates/index.ts`). It appears on default-template collections without their own
`corbel.grid_promos`. Edit or remove it there, give collections their own tiles, or turn off
`collections.gridPromos.isEnabled`.

**A collection uses the wrong layout**
Layouts are chosen by handle in `collections.templates`, not by the template suffix in Shopify admin (the Storefront
API does not expose it). Add the handle under the right template. A handle listed under two templates gets the first
match in the map's key order.

**The tree rail or breadcrumb is empty on a sidebar template**
The `sidebar-tree`, `sidebar-tree-drawer`, `global-sidebar` and `two-sidebar` templates read the `categories` menu;
`hub` and `subgrid` read `demo-layouts`. Create those menus or edit the handles in
`lib/collections/templates/index.ts`.

**The sort menu's first option is "Featured" though the collection sorts by best selling (or the reverse)**
The Storefront API does not expose a collection's admin sort. Mirror it in `collections.defaultSortBy`; unlisted
collections are treated as `manual` ("Featured"). The shipped map holds the demo's handles.

**Numbered pages stop at page 10**
The Storefront API returns at most 250 products a request, so 24-per-page browsing reaches 10 pages. Use
`collections.loadMoreHandles` for very large collections, or split them.

**The product page skeleton has a different layout from the loaded page**
The product's layout comes from its `product.page_layout` metafield, which loads with the product; the skeleton is
drawn from `products.layouts` before that. Add the product handle to `products.layouts` with the same value.

**A product ignores its `product.page_layout` metafield**
A `pageLayout` in `products.templates` for that handle wins over the metafield. Also check the value: unknown values
fall back silently.

**A pre-order shows as a normal purchase option**
Corbel recognizes pre-orders only from selling plan names and options containing a keyword in `pdp.preorder.keywords`,
and only for plans without recurring deliveries. Add your app's wording to the list.

**The tax note under prices is wrong**
`pdp.taxesIncluded` must mirror **Settings → Taxes and duties → "Include sales tax in product price"**; the Storefront
API does not expose that setting.

## Markets, languages and prices

**Prices show in the wrong currency**
The default market is `localization.country: "VN"` (the demo store's). Set it to your main country, and make sure that
country is in a Shopify market assigned to the Headless storefront.

**`Unsupported commerce country: …` or `Unsupported commerce language: …`**
`lib/i18n/index.ts` accepts only the countries `VN` and `CA` and the languages `EN` and `FR`. Edit `locales`,
`defaultLocale`, `getCountryCode` and `getLanguageCode` for your markets
([Configuration]({{ '/pro/configuration/' | relative_url }}#localization-and-markets)).

**The country or language picker does not show**
The pickers list only the countries and languages Shopify returns for the storefront. Assign the markets to the
Headless storefront in **Settings → Markets**, and publish the languages in **Settings → Languages**
(`scripts/corbel/publish-language.mjs` can publish one). A locale must also be listed in `lib/i18n/index.ts`.

**Canonical URLs, the sitemap or `/llms.txt` point at `localhost`**
`site.url` falls back to `http://localhost:3000` outside Vercel. Set it to your domain in `lib/config/index.ts`.

## Customer accounts

**Sign-in ends on `/account/sign-in-failed`, or Shopify reports a redirect URI mismatch**
In the Headless storefront's **Customer Account API** settings, the callback URI must be exactly
`https://<your-domain>/account/authorize`, the JavaScript origin `https://<your-domain>`, and the logout URI
`https://<your-domain>/`. Register each domain you sign in from (production, previews, a tunnel).

**Signed-in customers get signed out on every deploy**
`CUSTOMER_ACCOUNT_SESSION_SECRET` changed. Keep it stable across deployments.

## Seed scripts

| Message                                                                   | Fix                                                                                                                                              |
| ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Pass --store shop.myshopify.com (after \`shopify store auth\`).`         | Pass `--store`, or set both `SHOPIFY_ADMIN_STORE_DOMAIN` and `SHOPIFY_ADMIN_ACCESS_TOKEN`                                                        |
| `Pass --preset <name> (a folder in scripts/corbel/presets).`              | Pass `--preset corbel`                                                                                                                           |
| `Pass --preset <name> and --media-dir <dir>.` (`seed-catalog.mjs`)        | The demo's product images are not in the repository; supply a folder with `<image key>.webp` per key in `catalog.json`                           |
| `<type>.<field> needs <other type> first.`                                | A definition references another that does not exist yet; run `metaobject-definitions.mjs --apply`, which creates them in order                   |
| `Size guide page "size-guide" not found; create pages first.`             | The catalog's pages were not created; check the script's `write_content` access                                                                  |
| `source product linden-modular-sofa not found` (`seed-demo-products.mjs`) | Run `seed-catalog.mjs` first                                                                                                                     |
| `retry   Admin API call failed transiently`                               | Shopify CLI dropped a call; the script retries up to four times                                                                                  |
| `--revalidate needs REVALIDATE_SECRET in the environment.`                | Export `REVALIDATE_SECRET` (the deployment's value) before running `seed-liquid-demo.mjs --revalidate …`                                         |
| Access denied on a mutation                                               | The CLI session or token lacks a scope; re-run `shopify store auth` with the scopes listed in [Shopify content]({{ '/pro/shopify-content/' | relative_url }}#seed-scripts) |
