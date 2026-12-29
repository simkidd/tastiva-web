# tastiva-web
Full homepage, shop (category and search), product options, persisted cart.

    npm install
    cp .env.example .env.local
    npm run dev       # http://localhost:3000
    npm test
    npm run build

## API contract (proposed, not yet connected)
- `GET /api/v1/checkout/config` returns `{ data: { delivery: Delivery[] } }`
- `POST /api/v1/discounts/validate` `{ code }` returns `{ data: Discount }`
- `POST /api/v1/orders` `{ customer, lines, discountCode }` returns `{ data: Order }` with `paymentUrl` from server-side Paystack initialisation
- `GET /api/v1/orders/:number` returns `{ data: Order }` (the server must require proof of ownership)
- `GET /api/v1/products?category=&q=` returns `{ data: Product[] }`
- `GET /api/v1/products/:slug` returns `{ data: Product }`
`Product` is defined in `src/lib/catalog.ts`. Prices are whole naira. The server must recalculate all prices.

## Images
None yet. Homepage photos: drop `<name>.webp` in `public/images/` (names are listed in ASSETS.md). Product photos: set `image` on the product. Record each in `ASSETS.md`.

## Remaining
Brand and support pages, account pages,
HTTP API client, payment return page, pagination, structured data.
