# Zappale Storefront

Zappale uses Shopify for commerce, Next.js for the storefront, and Eve for the optional shopping assistant.

Deploy this storefront on Netlify with the settings in `netlify.toml`. Set the Shopify variables in the Netlify project before deploying. Pushes to `main` trigger a production build and deployment.

## Getting Started

1. Install dependencies with pnpm 12 and Node.js 26:

```sh
pnpm install --frozen-lockfile
```

2. In Shopify admin, create a storefront token in **Settings → Apps and sales channels → Headless**, enable the required Storefront API permissions, then add your Shopify credentials:

```sh
cp .env.example .env.local
```

```
NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN=your-store.myshopify.com
NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN=your-token
NEXT_PUBLIC_SHOPIFY_SHOP_ID=123456789
```

3. Start the development server:

```sh
pnpm dev
```

For local HTTPS, install [Portless](https://portless.sh) globally with `pnpm add -g portless`, then run `pnpm dev:portless`.

See [vercel.shop/docs/getting-started](https://vercel.shop/docs/getting-started) for the full setup guide and [Storefront API Permissions](https://vercel.shop/docs/reference/storefront-api-permissions) for the complete scope reference.

Customer authentication is disabled by default. Follow the [authentication guide](https://vercel.shop/docs/anatomy/authentication) to configure Shopify credentials and callback URLs before enabling `auth.isEnabled` in `lib/config/index.ts`.

Shop Agent is disabled by default. The agent uses a direct OpenAI model and requires `OPENAI_API_KEY`. Its Netlify runtime and abuse controls must be configured and verified before enabling public chat.

## Documentation

Full documentation is available at [vercel.shop](https://vercel.shop).

## License

MIT
