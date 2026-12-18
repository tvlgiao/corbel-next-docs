# Corbel for Next.js: documentation

Public documentation for Corbel Pro and Corbel Lite, the headless Shopify storefronts for Next.js by PapaThemes. Served by GitHub Pages from the root of `main` (plain Jekyll, no Actions workflow).

## Edit content

- `pro/` and `lite/` are generated. Edit the `docs/` folder of the theme repository, then run:

  ```sh
  node scripts/sync-docs.mjs ../corbel-next ../corbel-lite
  ```

- The other pages (`index.md`, `lite-or-pro.md`, `release-notes.md`, `support.md`) are edited here.
- The menu is `_data/nav.yml`. Product, demo and contact links are in `_config.yml`.
- After adding a JPEG to `assets/images/`, run `node scripts/image-sizes.mjs`.

## Check before you push

```sh
jekyll build && node scripts/check-links.mjs
```

## Custom domain

The site runs at <https://corbel-next.papathemes.com> (see `CNAME`). The DNS record for `papathemes.com` is a CNAME `corbel-next` pointing to `tvlgiao.github.io`.
