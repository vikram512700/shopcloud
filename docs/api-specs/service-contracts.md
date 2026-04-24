# Service Contracts

## Required endpoints

Every service must expose:

- `GET /health`
- `GET /ready`
- `GET /metrics`

## REST conventions

- APIs are versioned under `/api/v1`.
- Success responses use JSON.
- Errors return JSON with `error` and `details` fields where appropriate.

## Initial core endpoints

- `user-service`
  - `POST /api/v1/users`
  - `GET /api/v1/users`
  - `GET /api/v1/users/{userId}`
- `product-catalog`
  - `GET /api/v1/products`
  - `GET /api/v1/products/{productId}`
- `cart-service`
  - `GET /api/v1/carts/{cartId}`
  - `POST /api/v1/carts/{cartId}/items`
- `order-service`
  - `POST /api/v1/orders`
  - `GET /api/v1/orders/{orderId}`
- `payment-service`
  - `POST /api/v1/payments/authorize`
  - `POST /api/v1/payments/{paymentId}/capture`
- `inventory-service`
  - `GET /api/v1/inventory/{sku}`
  - `POST /api/v1/inventory/reservations`

