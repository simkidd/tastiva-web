# API contract expected by tastiva-web (base `/api/v1`)
Success: `{ data, meta? }`. Error: `{ error: { message } }`. Auth: httpOnly, Secure cookies; CORS must allow credentials.
Types live in `src/lib` (Product, Order, Delivery, Discount, User, Meta). Money is whole naira.

| Method | Path | Body / query | data |
|---|---|---|---|
| GET | /products | category, q, page, limit | Product[] + meta |
| GET | /products/:slug | | Product |
| GET | /checkout/config | | { delivery } |
| POST | /discounts/validate | code | Discount |
| POST | /orders | customer, lines, discountCode | Order (paymentUrl) |
| GET | /orders/:number | | Order or null; ownership must be checked |
| GET | /account/orders | | Order[] |
| GET | /payments/verify/:reference | | { status, orderNumber } |
| POST | /enquiries | EnquiryInput as JSON, or as multipart with one `photo` (bespoke only, 5 MB) | { id } |
| GET | /enquiries/:id/photo | staff only | { url }, works for ten minutes |
| POST | /auth/register, /auth/login | email, password, name? | User |
| POST | /auth/forgot-password, /auth/logout | | null |

The server must recalculate prices, discounts and fees from product and option ids.

Not yet in this contract or wired up: profile and address endpoints (kept on the device), contact messages, password reset completion, server-side cookie forwarding.
