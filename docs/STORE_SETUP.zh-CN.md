# Zappale 开发与上线清单

## 当前结构

- 商品、购物车、价格、库存与结账继续由 Shopify / Hydrogen 管理，未新增独立订单或支付底账。
- `/support` 是售后帮助入口；导航和页脚提供 Shopify 托管客户账户链接。
- 客户账户 URL 已从店铺配置核验，集中在 `lib/config/index.ts` 的 `support.customerAccountUrl`。
- 原有自建客户账户 OAuth 和 Shop Agent 保持关闭。托管账户不需要应用内 OAuth 凭据。
- 页面使用英文，保持现有 US / EN 市场设置；不会根据语言硬编码币种。

## 本地启动

项目锁定 Node.js 26、pnpm 12.18.0。使用 `pnpm install --frozen-lockfile`，不要降级依赖或重写锁文件。

复制 `.env.example` 到 `.env.local`，配置：

- `NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN=pmxitd-b1.myshopify.com`
- `NEXT_PUBLIC_SHOPIFY_SHOP_ID=81293934814`
- `NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN`：从此店铺 Headless 渠道取得的公开 Storefront token。

本项目不需要 Admin API token；不要把 Admin 凭据放入任何 `NEXT_PUBLIC_*` 变量。Codex 的 Shopify 连接不等于此网站已有运行时 Storefront token。

执行 `pnpm dev`，打开 http://localhost:3000。使用 `pnpm lint`、`pnpm typecheck` 和 `pnpm build` 验证。

## 商家需要完成的配置（本次未变更）

1. 确认商品已发布到 Headless 渠道，且目标市场、配送区域、币种配置正确。
2. 在 Shopify 配置并发布真实退货政策：期限、商品例外、运费和仓库地址。不要将帮助页面当作正式政策。
3. 启用并验证自助退货及退货规则；仅启用新版客户账户并不代表自助退货已打开。
4. 验证客户确认邮件中有有效客服联系方式。
5. 在测试订单上检查：部分退货、不可退商品、已发货与未发货混合状态、取消请求、换货人工处理及退款通知。
6. 验证商品选择、购物车增减/删除和 Shopify Checkout 跳转；不要为验证创建真实付款或退款。
7. 上线时配置正式前台 URL、域名、缓存失效和 Shopify Webhook；本次没有部署或修改 DNS。

## 后续 Codex 开发边界

优先完成真实商品接入和浏览器验证，再按需求做视觉设计。自建售后工单属于第二阶段：买家鉴权、本人订单访问、退货申请、服务端审核及同步都需要独立验收。当前没有实现自动退款、自动换货，也没有发送客户通知。

保留根目录 `resume/` 等无关文件。不提交 `.env.local` 或令牌。

## Verification and remaining work

- Dependencies match the lockfile. Typecheck, scoped lint and production build pass (63 pages). Full-project lint is blocked by unrelated resume/portfolio/node_modules, which is preserved.
- Browser verified: homepage (8 products), default catalog (20), images, support page, product details, cart add/remove, hosted Shopify account login entry, and Go to Checkout reaching the Shopify-hosted zappale.com checkout with the correct $29.99 product.
- Product results and facets explicitly use unavailableProducts: LAST, preserving Shopify's unavailable-last ordering. Exact-query API comparisons and browser regression checks were run; no new test files or dependencies were added.
- The production storefront serves Shopify images directly from Shopify CDN with the responsive `next/image` widths of 1320 and 1920 pixels. A local production build returned WebP for all 20 catalog images. The product gallery preloads its primary image.
- Resolved Shopify-side availability: shipping had migrated to Markets but the US market was set to no shipping. Legacy delivery-profile rates existed but were not applied in the new market configuration.
- Authorized online change: US market now has active Standard shipping for all products from the existing location, USD 5.99 below USD 50 and free at USD 50 or above, matching the verified previous general-profile terms. No delivery-time promise was added (None). Geography, inventory quantities, payment configuration and product prices were not changed.
- After saving: Storefront US context reports all 20 published products available; the existing Hydrogen cart handler accepts one item with no warnings/errors. Browser checkout navigation succeeds. The browser test line was removed and the cart is empty. A separate anonymous API test cart was created; no orders or payments were submitted.
- Shopify checkout uses the one-page layout and allows guest checkout. Customers enter an email and first and last names. The shipping phone number and address line 2 are optional. The company name field is hidden.
- The hosted checkout was tested with a public New York address in ZIP code 10018. Standard shipping was USD 5.99 on a USD 49.98 subtotal and free on a USD 54.98 subtotal. The checkout totals were USD 55.97 and USD 54.98, respectively. The test cart was restored to empty.
- Shopify lists PayPal Express Checkout as active with a linked account, USD support, and a 2% Shopify transaction fee billed monthly. A real mobile checkout displayed PayPal at the top, before the contact and delivery fields.
- The credit card option uses Shopify's Test Payment Gateway. The admin is set to capture at checkout and fulfill orders manually. Test orders, live payment and payout, and refunds still need merchant validation. Signed-out visitors reach Shopify's store password page.
- Remaining: real return policy and self-service return rules, authenticated customer order/return acceptance, production deployment/domain and cache webhook setup. This is not a full launch acceptance.
- If the normal pnpm shim fails, invoke its installed JS launcher with the installed Node 24 executable:

```sh
/Users/jericho/.nvm/versions/node/v24.13.1/bin/node "$HOME/Library/pnpm/.tools/pnpm/12.18.0/node_modules/pnpm/bin/pnpm.mjs" dev
```
