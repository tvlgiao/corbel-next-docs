---
layout: default
title: Customization
permalink: /pro/customization/
edition: pro
lead: Change colors, fonts and presets, add a section and find the files behind each page.
---

This guide is for developers changing how Corbel looks or behaves. Read the repository's AGENTS.md
first: it sets the architecture (Shopify owns commerce, Next.js owns the app, Eve owns the agent), the boundary rules
and the code style. This guide points to where things live and summarizes the conventions you meet most.

- [Styling: tokens, presets, color schemes, fonts](#styling-tokens-presets-color-schemes-fonts)
- [Project map](#project-map)
- [Add a section](#add-a-section)
- [Conventions](#conventions)
- [Testing and checks](#testing-and-checks)
- [Keeping up with the upstream template](#keeping-up-with-the-upstream-template)

## Styling: tokens, presets, color schemes, fonts

Corbel uses Tailwind CSS 4. Style with utility classes; CSS files hold only tokens, resets, keyframes and shared
utilities.

| File                      | Holds                                                                                                                                                                                                                                                                                                 |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `app/globals.css`         | Entry point. Imports Tailwind, `corbel-theme.css` and `presets.css`; maps CSS variables to Tailwind colors (`@theme inline`); default light tokens on `:root` (`--background`, `--foreground`, `--primary`, `--border`, `--radius`, …)                                                                |
| `app/corbel-theme.css`    | Corbel-only tokens (`--brand`, `--button`, `--surface`, `--stone`, `--gutter`, `--container-page: 90rem`, `--font-heading`), the **Corbel preset's six light color schemes**, dark-mode base tokens, and shared utilities (`button-type`, `section-padding`, `text-scrim-corner`, product grid rules) |
| `app/presets.css`         | **Generated** by `scripts/corbel/build-presets.mjs`: color schemes and type/button tokens for the Bisque, Neroli and Savile presets, and the dark schemes of all four presets. Do not edit by hand if you plan to regenerate it.                                                                      |
| `app/fonts.ts`            | `next/font/google` faces and the heading/body pair per preset (`PRESET_FONT_CLASSES`)                                                                                                                                                                                                                 |
| `lib/color-mode/index.ts` | Light/dark mode: browser theme colors per preset, the `corbel-color-mode` cookie and storage key                                                                                                                                                                                                      |

### Presets

`theme.preset` in `lib/config/index.ts` picks one of four looks from the Liquid theme. It sets
`<html data-preset="…">` and the font classes on `<body>` (`app/[locale]/layout.tsx`).

| Preset             | Heading font     | Body font     |
| ------------------ | ---------------- | ------------- |
| `corbel` (default) | Cormorant        | DM Sans       |
| `bisque`           | Playfair Display | Source Sans 3 |
| `neroli`           | Lora             | DM Sans       |
| `savile`           | DM Serif Display | Manrope       |

Only the Corbel faces preload (`next/font` options must be literals); the others load with metric-matched fallbacks.

### Color schemes

Sections, the header (`header.colorScheme`) and the footer (`footer.colorScheme`) each take a scheme from `scheme-1` to
`scheme-6`. An element with `data-scheme="scheme-N"` sets that scheme's variables (`--background`, `--foreground`,
`--muted`, `--border`, `--brand`, `--primary`, …) and its subtree inherits them. Tailwind classes such as
`bg-background` and `text-foreground` then follow the scheme.

To change the Corbel preset's colors, edit the `[data-scheme="scheme-N"]` blocks in `app/corbel-theme.css` (and the
matching `:root` values in `app/globals.css`, which act as `scheme-1` outside any section). For the other presets,
edit `app/presets.css` or regenerate it:

```sh
node scripts/corbel/build-presets.mjs --source <corbel-liquid-theme>/config/settings_data.json
```

The Liquid theme's `settings_data.json` is not in this repository.

Dark mode is driven by the toggle (`<html data-theme="dark">`), not by `prefers-color-scheme` alone: the toggle's saved
choice wins, and without one the page follows the system. Use the `theme-dark:` variant for dark-only styles.

### Fonts

To change a preset's fonts, swap the `next/font/google` imports in `app/fonts.ts`. Keep the variable names
`--font-corbel-heading` and `--font-corbel-body`: `--font-heading` and `--font-sans` read them.

### Logo

The header logo is the shop's brand logo from **Settings → Brand** in Shopify (`lib/brand/server.ts`). Without a logo, the header shows
`site.name` from `lib/config/index.ts` as a text wordmark.

## Project map

### Routes (`app/`)

Storefront pages live under `app/[locale]/`. `proxy.ts` rewrites clean public URLs to these routes from the
`NEXT_LOCALE` cookie, so `[locale]` never shows in the address bar.

| URL                                                                      | File                                                                               |
| ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| `/`                                                                      | `app/[locale]/page.tsx` (sections from the `home` `corbel_page`)                   |
| `/collections`                                                           | `app/[locale]/collections/page.tsx`                                                |
| `/collections/all`                                                       | `app/[locale]/collections/all/page.tsx`                                            |
| `/collections/<handle>`                                                  | `app/[locale]/collections/[handle]/page.tsx`                                       |
| `/products/<handle>`                                                     | `app/[locale]/products/[handle]/page.tsx`                                          |
| `/search`                                                                | `app/[locale]/search/page.tsx`                                                     |
| `/cart`                                                                  | `app/[locale]/cart/page.tsx`                                                       |
| `/pages/<handle>`                                                        | `app/[locale]/pages/[handle]/page.tsx`                                             |
| `/blogs/<blog>`, `/blogs/<blog>/<article>`, `/blogs/<blog>/tagged/<tag>` | `app/[locale]/blogs/[blogHandle]/…`                                                |
| `/policies/<handle>`                                                     | `app/[locale]/policies/[handle]/page.tsx`                                          |
| `/account/…`                                                             | `app/[locale]/account/` (orders, order detail, addresses, profile, sign-in failed) |
| 404                                                                      | `app/[locale]/not-found.tsx`, `app/[locale]/[...missing]/page.tsx`                 |
| Root layout (header, footer, announcement bar, analytics)                | `app/[locale]/layout.tsx`                                                          |

Outside `[locale]`: `app/api/webhooks/shopify` and `app/api/revalidate` (cache), `app/api/agent` and `app/agent`
(Shop Agent), `app/md`, `app/llms.txt`, `app/sitemap*`, `app/robots.ts` (answer engines and SEO).

### Components (`components/`)

| Folder                                                                          | Holds                                                                                                                                                      |
| ------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ui/`                                                                           | Primitives with primitive props only: `button`, `container`, `page`, `sections`, `link`, `sheet`, `dialog`, `accordion`, `select`, `swatch`, `skeleton`, … |
| `sections/`                                                                     | One component per section type, plus `render-sections.tsx` (the type → component map) and `section-frame.tsx`                                              |
| `nav/`                                                                          | Header: desktop menu, mega panel, mobile menu, bottom tab bar, search modal, cart and account icons, color-mode toggle                                     |
| `footer/`, `announcement-bar/`, `newsletter/`, `age-verifier/`, `localization/` | Site-wide chrome                                                                                                                                           |
| `collections/`                                                                  | Collection page, filters, sort, toolbar, tree rail, grid promo tile, pagination, infinite grid                                                             |
| `product-detail/`                                                               | Product page: media, info, buy buttons, option pickers, tabs, size guide, FBT, bundles, pickup, stock notice, story band, gift card                        |
| `product-card/`                                                                 | Product cards and quick shop                                                                                                                               |
| `product/`                                                                      | Product rails such as "You may also like"                                                                                                                  |
| `cart/`                                                                         | Cart drawer and page, line items, summary, upsell, gift wrap and note                                                                                      |
| `blog/`, `content/`, `contact/`                                                 | Blog index and articles, rich text pages, contact page                                                                                                     |
| `account/`                                                                      | Customer account pages                                                                                                                                     |
| `search/`, `schema/`, `analytics/`, `agent/`, `media/`, `error/`, `not-found/`  | Search, Schema.org data, analytics, Shop Agent, media players, error states                                                                                |

### Data (`lib/`)

`lib/` is organized by domain, then by execution context: `index.ts` (universal), `server.ts` (server only, cached
`get*` wrappers), `client.ts`, `action.ts` (Server Actions), `request.ts` (used by `proxy.ts` and route handlers),
`types.ts`. Shopify access lives in `lib/shopify/`: GraphQL fragments in `fragments/`, uncached `fetch*` operations in
`operations/`, and pure transforms from Shopify responses to domain types in `transforms/`.

## Add a section

A section is a Shopify metaobject type, a domain type, a transform and a component. The build fails until every piece
is in place (`SECTION_COMPONENTS` is typed against the `PageSection` union).

1. **Definition**: add the metaobject definition to `DEFINITIONS` in `scripts/corbel/metaobject-definitions.mjs`
   (before any definition that references it), and add its type to the `sections` field's references on
   `corbel_page`. Run `node scripts/corbel/metaobject-definitions.mjs --apply --store …`; it adds new types and fields
   to an existing store without touching the others.
2. **Type**: add the section's interface (with a unique `type` string) to the `PageSection` union in
   `lib/sections/types.ts`.
3. **Transform**: in `lib/shopify/transforms/sections/index.ts`, add a `*_SECTION_TYPE` constant and a
   `to…Section(metaobject)` function, and register it in `SECTION_TRANSFORMS`. Read fields with the helpers there
   (`fieldMap`, `text`, `int`, `bool`, `oneOf`, `mediaImage`, `children`). The section query in
   `lib/shopify/operations/sections/server.ts` already returns every field and its references through the shared
   fragments in `lib/shopify/fragments/sections/index.ts`; extend the fragments only for a new reference type.
4. **Cache tags**: if the section embeds products or collections, add their tags in `getSectionCommerceTags`
   (`lib/sections/index.ts`) so product and collection webhooks refresh pages that show it.
5. **Component**: add `components/sections/<name>.tsx` (a Server Component by default; put client state in a
   `<name>-client.tsx` leaf), wrap it in `SectionFrame` for scheme and padding, and register it in
   `SECTION_COMPONENTS` in `components/sections/render-sections.tsx`.
6. **Test**: add a unit test in `tests/unit/` for the transform and for the contract between the definition's field
   keys and what the transform reads (see the existing `*-sections.test.ts` files).
7. **Content**: create entries in Shopify and add them to a `corbel_page`'s `sections` list. Optionally add them to
   `scripts/corbel/presets/corbel/home.json` so `seed.mjs` creates them.

## Conventions

From AGENTS.md; read it for the full list.

- **Commerce facts come from Shopify.** Prices, availability, currency, cart totals and customer identity always come
  from Shopify responses. Never hand-write Shopify response types; derive them with `ResultOf<typeof DOC>`.
- **Shopify fetches, Next.js caches.** `lib/shopify/operations/**/server.ts` exports uncached `fetch*`;
  `lib/<domain>/server.ts` wraps them in `get*` with `"use cache"`, `cacheLife` and `cacheTag`. Pages call `get*`.
- **Cart writes go through Hydrogen handlers** (`/api/cart`, `useProductForm`, `useCartForm`), never Server Actions.
- **Shopify HTML** (`body`, `descriptionHtml`, `contentHtml`) is rendered only after `sanitizeShopifyHtml`.
- **Server Components by default**; push `"use client"` to the smallest leaf.
- **Images** use `next/image` with `sizes="100vw"`; internal links use `Link` from `@/components/ui/link`.
- **Copy is inline** beside its component, in English; there is no `t()` runtime.
- **Every new `process.env.X`** gets a row in `.env.example` and an entry in `turbo.json` `globalEnv`.
- **Spacing**: `Container` sets only horizontal padding and max width; `Page` owns top and bottom padding; sibling
  sections go in `Sections`; children carry no outer margins.
- **Style**: alphabetize object keys, union members and export lists; no barrel files; named exports in component
  files; files in `kebab-case`.

## Testing and checks

| Command                       | Runs                                                              |
| ----------------------------- | ----------------------------------------------------------------- |
| `pnpm test`                   | Vitest unit tests (`tests/unit/**/*.test.ts`)                     |
| `pnpm test <file or pattern>` | Only the matching tests                                           |
| `pnpm lint`                   | `oxlint` and the `oxfmt` format check                             |
| `pnpm format`                 | Formats the code, including import order                          |
| `pnpm typecheck`              | `next typegen` and `tsc --noEmit` (no Shopify credentials needed) |
| `pnpm build`                  | Production build (needs the required environment variables)       |

Testing policy (AGENTS.md "Testing"): pure logic gets a test (transforms in `lib/shopify/transforms/**`, helpers in
`lib/**/index.ts`, and the contracts between `scripts/corbel/` metaobject definitions and the transforms that read
them), every bug fix adds a test that fails without the fix, and behavior a unit test cannot reach (focus, media,
layout) is checked in a browser against a store.

## Keeping up with the upstream template

Corbel is built on the Vercel Shop template; `.vercel-shop/template.json` records the release it is based on. The
`update-shop` agent skill in `.agents/skills/` merges newer template releases. Keep Corbel's "Testing" section in
AGENTS.md when merging, and keep template updates out of unrelated changes.
