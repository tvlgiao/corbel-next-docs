---
layout: default
title: Deploy in 5 minutes
permalink: /pro/deploy-in-5-minutes/
edition: pro
lead: Go from the code to a live Vercel deployment with only the required settings.
---

The shortest path from your Corbel copy to a live storefront on Vercel. It assumes you already have:

- the Corbel zip you downloaded from papathemes.com after purchase, unzipped and pushed to a Git repository of your own
  (GitHub, GitLab or Bitbucket; keep it private, see LICENSE);
- a Shopify store with the **Headless** sales channel installed;
- a Vercel account.

For every option and the reasons behind it, see [Getting started]({{ '/pro/getting-started/' | relative_url }}).

## 1. Create a Storefront token (Shopify, 1 minute)

In Shopify admin, open **Sales channels → Headless → Create storefront**. On the storefront page:

1. Copy the **public access token**.
2. Under **Storefront API permissions**, turn on the scopes listed in
   [Storefront API permissions]({{ '/pro/getting-started/' | relative_url }}#storefront-api-permissions).
3. Note your shop's numeric ID (see [Create a Storefront API token]({{ '/pro/getting-started/' | relative_url }}#create-a-storefront-api-token)).

## 2. Import the repository (Vercel, 1 minute)

In Vercel, click **Add New → Project → Import Git Repository** and pick your Corbel repository. Vercel detects
Next.js; keep the default build settings.

## 3. Set the environment variables (2 minutes)

Before clicking Deploy, open **Environment Variables** and add exactly these names:

| Variable                                      | Value                                        |
| --------------------------------------------- | -------------------------------------------- |
| `NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN`            | `your-store.myshopify.com`                   |
| `NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN` | The public access token from step 1          |
| `NEXT_PUBLIC_SHOPIFY_SHOP_ID`                 | The numeric shop ID, for example `123456789` |

Customer accounts are on by default (`auth.isEnabled` in `lib/config/index.ts`). Either add the three customer account
variables (`CUSTOMER_ACCOUNT_SESSION_SECRET`, `SHOPIFY_CUSTOMER_ACCOUNT_API_CLIENT_ID`,
`SHOPIFY_CUSTOMER_ACCOUNT_API_CLIENT_SECRET`; see
[Required while customer accounts are on]({{ '/pro/getting-started/' | relative_url }}#required-while-customer-accounts-are-on)) or set
`auth.isEnabled` to `false` and commit that before deploying. Without one or the other the build stops.

## 4. Deploy (1 minute)

Click **Deploy**. When the build finishes, open the production URL: the home page, collections and product pages read
your catalog straight away.

## Next steps

- Connect the Shopify webhooks so catalog edits appear without a redeploy:
  [Connect Shopify webhooks]({{ '/pro/getting-started/' | relative_url }}#connect-shopify-webhooks-cache-revalidation).
- Fill the content the sections read (home page, menus, footer): [Shopify content]({{ '/pro/shopify-content/' | relative_url }}).
- Change layouts and features: [Configuration]({{ '/pro/configuration/' | relative_url }}).
- Something missing or a build error: [Troubleshooting]({{ '/pro/troubleshooting/' | relative_url }}).
