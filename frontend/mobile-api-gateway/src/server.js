import express from "express";

const app = express();
const port = Number(process.env.PORT || 8000);
const requestCounts = new Map();

const serviceUrls = {
  user: process.env.USER_SERVICE_URL || "http://user-service:8001",
  catalog: process.env.PRODUCT_CATALOG_URL || "http://product-catalog:8002",
  cart: process.env.CART_SERVICE_URL || "http://cart-service:8003",
  order: process.env.ORDER_SERVICE_URL || "http://order-service:8004",
  payment: process.env.PAYMENT_SERVICE_URL || "http://payment-service:8005",
  inventory: process.env.INVENTORY_SERVICE_URL || "http://inventory-service:8006"
};

app.use(express.json());

app.use((req, _res, next) => {
  requestCounts.set(req.path, (requestCounts.get(req.path) || 0) + 1);
  next();
});

app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "mobile-api-gateway",
    environment: process.env.SHOPCLOUD_ENV || "development"
  });
});

app.get("/ready", (_req, res) => {
  res.json({ status: "ready", service: "mobile-api-gateway" });
});

app.get("/metrics", (_req, res) => {
  const total = [...requestCounts.values()].reduce((sum, value) => sum + value, 0);
  res.type("text/plain").send(
    `# TYPE shopcloud_mobile_api_gateway_requests_total counter\nshopcloud_mobile_api_gateway_requests_total ${total}\n`
  );
});

app.get("/api/v1/platform/summary", async (_req, res) => {
  const checks = await Promise.all(
    Object.entries(serviceUrls).map(async ([name, baseUrl]) => {
      try {
        const response = await fetch(`${baseUrl}/health`);
        return { name, status: response.ok ? "ok" : "degraded" };
      } catch (_error) {
        return { name, status: "offline" };
      }
    })
  );

  res.json({
    platform: "ShopCloud",
    environment: process.env.SHOPCLOUD_ENV || "development",
    services: checks
  });
});

app.get("/api/v1/products", async (_req, res) => {
  res.status(200).json(await proxyJson(`${serviceUrls.catalog}/api/v1/products`));
});

app.get("/api/v1/products/:productId", async (req, res) => {
  res.status(200).json(await proxyJson(`${serviceUrls.catalog}/api/v1/products/${req.params.productId}`));
});

app.get("/api/v1/carts/:cartId", async (req, res) => {
  res.status(200).json(await proxyJson(`${serviceUrls.cart}/api/v1/carts/${req.params.cartId}`));
});

app.post("/api/v1/carts/:cartId/items", async (req, res) => {
  const response = await fetch(`${serviceUrls.cart}/api/v1/carts/${req.params.cartId}/items`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(req.body)
  });

  res.status(response.status).json(await response.json());
});

app.post("/api/v1/checkout", async (req, res) => {
  try {
    const { userId, cartId, items, totalAmount, currency = "USD" } = req.body;

    for (const item of items || []) {
      const reserveResponse = await fetch(`${serviceUrls.inventory}/api/v1/inventory/reservations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sku: item.sku, quantity: item.quantity })
      });

      if (!reserveResponse.ok) {
        res.status(reserveResponse.status).json(await reserveResponse.json());
        return;
      }
    }

    const orderResponse = await fetch(`${serviceUrls.order}/api/v1/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, cartId, items, totalAmount, currency })
    });

    const order = await orderResponse.json();
    if (!orderResponse.ok) {
      res.status(orderResponse.status).json(order);
      return;
    }

    const paymentResponse = await fetch(`${serviceUrls.payment}/api/v1/payments/authorize`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        order_id: order.orderId,
        amount: totalAmount,
        currency,
        method: "card"
      })
    });

    const payment = await paymentResponse.json();
    if (!paymentResponse.ok) {
      res.status(paymentResponse.status).json(payment);
      return;
    }

    res.status(201).json({
      checkoutStatus: "completed",
      userId,
      cartId,
      order,
      payment
    });
  } catch (error) {
    res.status(500).json({
      error: "Checkout orchestration failed",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

async function proxyJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Downstream request failed for ${url}`);
  }

  return response.json();
}

app.listen(port, () => {
  console.log(`mobile-api-gateway listening on ${port}`);
});

