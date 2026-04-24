import express from "express";

const app = express();
const port = Number(process.env.PORT || 8003);
const requestCounts = new Map();
const carts = new Map();

app.use(express.json());

app.use((req, _res, next) => {
  requestCounts.set(req.path, (requestCounts.get(req.path) || 0) + 1);
  next();
});

app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "cart-service",
    environment: process.env.SHOPCLOUD_ENV || "development"
  });
});

app.get("/ready", (_req, res) => {
  res.json({ status: "ready", service: "cart-service" });
});

app.get("/metrics", (_req, res) => {
  const total = [...requestCounts.values()].reduce((sum, value) => sum + value, 0);
  res.type("text/plain").send(
    `# TYPE shopcloud_cart_service_requests_total counter\nshopcloud_cart_service_requests_total ${total}\n`
  );
});

app.get("/api/v1/carts/:cartId", (req, res) => {
  const cart = carts.get(req.params.cartId) || { cartId: req.params.cartId, items: [], total: 0 };
  res.json(cart);
});

app.post("/api/v1/carts/:cartId/items", (req, res) => {
  const cartId = req.params.cartId;
  const existing = carts.get(cartId) || { cartId, items: [], total: 0 };
  const item = {
    productId: req.body.productId,
    sku: req.body.sku,
    quantity: Number(req.body.quantity || 1),
    price: Number(req.body.price || 0)
  };

  existing.items.push(item);
  existing.total = existing.items.reduce((sum, cartItem) => sum + cartItem.quantity * cartItem.price, 0);
  carts.set(cartId, existing);

  res.status(201).json({
    ...existing,
    eventName: "cart.updated"
  });
});

app.delete("/api/v1/carts/:cartId/items/:sku", (req, res) => {
  const cartId = req.params.cartId;
  const existing = carts.get(cartId);
  if (!existing) {
    res.status(404).json({ error: "Cart not found" });
    return;
  }

  existing.items = existing.items.filter((item) => item.sku !== req.params.sku);
  existing.total = existing.items.reduce((sum, cartItem) => sum + cartItem.quantity * cartItem.price, 0);
  carts.set(cartId, existing);
  res.json({ ...existing, eventName: "cart.updated" });
});

app.listen(port, () => {
  console.log(`cart-service listening on ${port}`);
});

