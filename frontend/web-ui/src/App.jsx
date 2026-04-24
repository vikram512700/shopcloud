import { useEffect, useState } from "react";

const gatewayUrl = import.meta.env.VITE_GATEWAY_URL || "http://localhost:8000";

export default function App() {
  const [products, setProducts] = useState([]);
  const [summary, setSummary] = useState(null);
  const [status, setStatus] = useState("Loading platform state...");

  useEffect(() => {
    async function load() {
      try {
        const [summaryResponse, productsResponse] = await Promise.all([
          fetch(`${gatewayUrl}/api/v1/platform/summary`),
          fetch(`${gatewayUrl}/api/v1/products`)
        ]);

        const summaryPayload = await summaryResponse.json();
        const productsPayload = await productsResponse.json();

        setSummary(summaryPayload);
        setProducts(productsPayload);
        setStatus("ShopCloud is ready for a basic browse-to-checkout flow.");
      } catch (_error) {
        setStatus("Platform services are not reachable yet.");
      }
    }

    load();
  }, []);

  async function quickCheckout(product) {
    const response = await fetch(`${gatewayUrl}/api/v1/checkout`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: "user-1",
        cartId: "cart-demo",
        items: [{ sku: product.sku, quantity: 1, price: product.price }],
        totalAmount: product.price,
        currency: product.currency
      })
    });

    const payload = await response.json();
    setStatus(response.ok ? `Checkout complete for ${payload.order.orderId}` : payload.details || payload.error);
  }

  return (
    <main className="page-shell">
      <section className="hero">
        <p className="eyebrow">Cloud-Native Storefront</p>
        <h1>ShopCloud</h1>
        <p className="hero-copy">
          A bootstrap storefront for the DevOps capstone, wired to a real API gateway and core services.
        </p>
        <p className="status">{status}</p>
      </section>

      <section className="platform-card">
        <h2>Platform Summary</h2>
        <pre>{JSON.stringify(summary, null, 2)}</pre>
      </section>

      <section className="catalog">
        <h2>Featured Products</h2>
        <div className="catalog-grid">
          {products.map((product) => (
            <article className="product-card" key={product.id}>
              <p className="product-sku">{product.sku}</p>
              <h3>{product.name}</h3>
              <p>{product.description}</p>
              <strong>
                {product.currency} {product.price}
              </strong>
              <button type="button" onClick={() => quickCheckout(product)}>
                Quick Checkout
              </button>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

