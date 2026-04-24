<script setup>
import { onMounted, ref } from "vue";

const gatewayUrl = import.meta.env.VITE_GATEWAY_URL || "http://localhost:8000";
const summary = ref(null);
const message = ref("Loading platform health...");

onMounted(async () => {
  try {
    const response = await fetch(`${gatewayUrl}/api/v1/platform/summary`);
    summary.value = await response.json();
    message.value = "Admin overview connected to the gateway.";
  } catch (_error) {
    message.value = "Gateway is unavailable right now.";
  }
});
</script>

<template>
  <main class="dashboard-shell">
    <section class="dashboard-header">
      <p class="eyebrow">Operations Console</p>
      <h1>ShopCloud Admin</h1>
      <p>{{ message }}</p>
    </section>

    <section class="summary-card">
      <h2>Environment Snapshot</h2>
      <pre>{{ JSON.stringify(summary, null, 2) }}</pre>
    </section>
  </main>
</template>

