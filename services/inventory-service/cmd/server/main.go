package main

import (
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"os"
	"sync"
	"sync/atomic"

	"shopcloud/inventory-service/internal/inventory"
)

type reservationRequest struct {
	SKU      string `json:"sku"`
	Quantity int    `json:"quantity"`
}

var requestCount uint64
var stock = inventory.SeedInventory()
var stockMu sync.Mutex

func main() {
	mux := http.NewServeMux()
	mux.HandleFunc("/health", healthHandler)
	mux.HandleFunc("/ready", readyHandler)
	mux.HandleFunc("/metrics", metricsHandler)
	mux.HandleFunc("/api/v1/inventory/reservations", reserveHandler)
	mux.HandleFunc("/api/v1/inventory/", itemHandler)

	port := os.Getenv("PORT")
	if port == "" {
		port = "8006"
	}

	log.Printf("inventory-service listening on %s", port)
	log.Fatal(http.ListenAndServe(":"+port, withMetrics(mux)))
}

func withMetrics(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		atomic.AddUint64(&requestCount, 1)
		next.ServeHTTP(w, r)
	})
}

func healthHandler(w http.ResponseWriter, _ *http.Request) {
	writeJSON(w, http.StatusOK, map[string]string{
		"status":      "ok",
		"service":     "inventory-service",
		"environment": envOrDefault("SHOPCLOUD_ENV", "development"),
	})
}

func readyHandler(w http.ResponseWriter, _ *http.Request) {
	writeJSON(w, http.StatusOK, map[string]string{
		"status":  "ready",
		"service": "inventory-service",
	})
}

func metricsHandler(w http.ResponseWriter, _ *http.Request) {
	w.Header().Set("Content-Type", "text/plain; version=0.0.4")
	fmt.Fprintf(
		w,
		"# TYPE shopcloud_inventory_service_requests_total counter\nshopcloud_inventory_service_requests_total %d\n",
		atomic.LoadUint64(&requestCount),
	)
}

func itemHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		return
	}

	sku := r.URL.Path[len("/api/v1/inventory/"):]
	item, ok := stock[sku]
	if !ok {
		http.Error(w, "sku not found", http.StatusNotFound)
		return
	}
	writeJSON(w, http.StatusOK, item)
}

func reserveHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		return
	}

	var payload reservationRequest
	if err := json.NewDecoder(r.Body).Decode(&payload); err != nil {
		http.Error(w, "invalid payload", http.StatusBadRequest)
		return
	}

	stockMu.Lock()
	defer stockMu.Unlock()

	item, ok := stock[payload.SKU]
	if !ok {
		http.Error(w, "sku not found", http.StatusNotFound)
		return
	}
	if payload.Quantity <= 0 || item.Available < payload.Quantity {
		http.Error(w, "insufficient inventory", http.StatusConflict)
		return
	}

	item.Available -= payload.Quantity
	item.Reserved += payload.Quantity
	writeJSON(w, http.StatusCreated, map[string]any{
		"event_name": "inventory.reserved",
		"sku":        payload.SKU,
		"quantity":   payload.Quantity,
		"remaining":  item.Available,
	})
}

func writeJSON(w http.ResponseWriter, status int, payload any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	if err := json.NewEncoder(w).Encode(payload); err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
	}
}

func envOrDefault(key, fallback string) string {
	value := os.Getenv(key)
	if value == "" {
		return fallback
	}
	return value
}

