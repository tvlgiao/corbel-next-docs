---
layout: default
title: Corbel for Next.js documentation
permalink: /
lead: Install, set up and customize Corbel, the headless Shopify storefront for Next.js by PapaThemes.
---

Shopify keeps your catalog, cart, checkout and customer accounts. Corbel renders the storefront, on your own host, with your own code. It comes in two editions, and each has its own guides.

{% include figure.html src="pro-home-hero" alt="Corbel Pro home page with a hero slideshow, a mega menu and country and language pickers" caption="The home page of the Corbel Pro demo." eager=true %}

<div class="choices">
  <section class="choice">
    <h2>Corbel Pro</h2>
    <p>The full storefront, downloaded as a zip after purchase.</p>
    <p><a class="button" href="{{ '/pro/deploy-in-5-minutes/' | relative_url }}">Set up Pro</a> <a class="button button--ghost" href="{{ site.pro_url }}">Get Pro</a></p>
    <ul>
      <li><a href="{{ '/pro/getting-started/' | relative_url }}">Getting started</a></li>
      <li><a href="{{ '/pro/configuration/' | relative_url }}">Configuration</a></li>
      <li><a href="{{ '/pro/shopify-content/' | relative_url }}">Shopify content</a></li>
      <li><a href="{{ '/pro/customization/' | relative_url }}">Customization</a></li>
      <li><a href="{{ '/pro/troubleshooting/' | relative_url }}">Troubleshooting</a></li>
    </ul>
  </section>
  <section class="choice">
    <h2>Corbel Lite</h2>
    <p>The free edition, with its code on GitHub.</p>
    <p><a class="button" href="{{ '/lite/deploy-in-5-minutes/' | relative_url }}">Set up Lite</a> <a class="button button--ghost" href="{{ site.lite_repo }}">Open GitHub</a></p>
    <ul>
      <li><a href="{{ '/lite/getting-started/' | relative_url }}">Getting started</a></li>
      <li><a href="{{ '/lite/configuration/' | relative_url }}">Configuration</a></li>
      <li><a href="{{ '/lite/shopify-content/' | relative_url }}">Shopify content</a></li>
      <li><a href="{{ '/lite/customization/' | relative_url }}">Customization</a></li>
      <li><a href="{{ '/lite/troubleshooting/' | relative_url }}">Troubleshooting</a></li>
    </ul>
  </section>
</div>

Not sure which one you need? See [Lite or Pro]({{ '/lite-or-pro/' | relative_url }}).

## Before you start

- A Shopify store with the **Headless** sales channel installed.
- A host for the app: Vercel, or your own Node.js server.
- Node.js 26 and pnpm to run or change the code on your computer.

## Where settings live

Corbel has no theme editor. Settings are split three ways:

| What | Where |
| --- | --- |
| Secrets and store credentials | Environment variables: `.env.local` on your computer, project settings on Vercel |
| Layouts, features and defaults | `shopConfig` in `lib/config/index.ts` |
| Sections, menus, banners and product details | Shopify admin: metaobjects, metafields, menus and pages |

A change in `lib/config/index.ts` needs a new build and deploy. A change in Shopify admin shows up once the storefront's cache is refreshed; the Getting started guide shows how to connect the webhooks that do this.
