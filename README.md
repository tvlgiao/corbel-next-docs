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
jekyll build --baseurl "" && node scripts/check-links.mjs
```

## Custom domain

The site runs at <https://tvlgiao.github.io/corbel-next-docs/>. To move it to `corbel-next.papathemes.com`:

1. Add a DNS CNAME record `corbel-next` pointing to `tvlgiao.github.io`.
2. Add a `CNAME` file with `corbel-next.papathemes.com`.
3. In `_config.yml`, set `url` to `https://corbel-next.papathemes.com` and `baseurl` to `""`.
