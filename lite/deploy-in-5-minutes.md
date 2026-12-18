---
layout: default
title: Deploy in 5 minutes
permalink: /lite/deploy-in-5-minutes/
edition: lite
lead: Go from the code to a live Vercel deployment with only the required settings.
---

The shortest path from this repository to a live storefront on Vercel. You need:

- this repository in your own GitHub account (fork it or use the **Deploy with Vercel** button in the
  [README](https://github.com/allcommerce/corbel-next-lite/blob/main/README.md));
- a Shopify store with the **Headless** sales channel installed;
- a Vercel account.

Customer accounts and the Shop Agent are off by default (`auth.isEnabled` and `agent.isEnabled` in
`lib/config/index.ts`), so three variables are all the deploy needs.

## 1. Create a Storefront token (Shopify, 2 minutes)

In Shopify admin, open **Sales channels → Headless → Create storefront**. On the storefront page:

1. Copy the **public access token**.
2. Under **Storefront API permissions**, turn on the scopes listed in
   [Storefront API permissions]({{ '/lite/getting-started/' | relative_url }}#storefront-api-permissions).
3. Note your shop's numeric ID (see [Create a Storefront API token]({{ '/lite/getting-started/' | relative_url }}#create-a-storefront-api-token)).

## 2. Import the repository (Vercel, 1 minute)

In Vercel, click **Add New → Project → Import Git Repository** and pick your repository. Vercel detects Next.js; keep
the default build settings.

## 3. Set the environment variables (1 minute)

Before clicking Deploy, open **Environment Variables** and add exactly these names:

| Variable                                      | Value                                        |
| --------------------------------------------- | -------------------------------------------- |
| `NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN`            | `your-store.myshopify.com`                   |
| `NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN` | The public access token from step 1          |
| `NEXT_PUBLIC_SHOPIFY_SHOP_ID`                 | The numeric shop ID, for example `123456789` |

## 4. Deploy (1 minute)

Click **Deploy**. When the build finishes, open the production URL: the home page (built-in defaults until you add
your own sections), collections, product pages, search and cart read your catalog straight away.

## Next steps

- Set your store name, search terms, tax note and cart options: [Configuration]({{ '/lite/configuration/' | relative_url }}).
- Connect the Shopify webhooks so catalog edits appear without a redeploy:
  [Connect Shopify webhooks]({{ '/lite/getting-started/' | relative_url }}#connect-shopify-webhooks-cache-revalidation).
- Create the header and footer menus and fill the home page: [Shopify content]({{ '/lite/shopify-content/' | relative_url }}).
- A build error or something missing: [Troubleshooting]({{ '/lite/troubleshooting/' | relative_url }}).
