package catalog

type Product struct {
	ID          string  `json:"id"`
	Name        string  `json:"name"`
	Description string  `json:"description"`
	Price       float64 `json:"price"`
	Currency    string  `json:"currency"`
	SKU         string  `json:"sku"`
}

func SeedProducts() map[string]Product {
	return map[string]Product{
		"prod-1": {
			ID:          "prod-1",
			Name:        "Nimbus Hoodie",
			Description: "Soft cotton hoodie for everyday wear.",
			Price:       59.99,
			Currency:    "USD",
			SKU:         "sku-hoodie",
		},
		"prod-2": {
			ID:          "prod-2",
			Name:        "Atlas Sneakers",
			Description: "Lightweight sneakers for weekend travel.",
			Price:       89.50,
			Currency:    "USD",
			SKU:         "sku-sneakers",
		},
		"prod-3": {
			ID:          "prod-3",
			Name:        "Voyager Backpack",
			Description: "Commuter backpack with laptop sleeve.",
			Price:       74.00,
			Currency:    "USD",
			SKU:         "sku-backpack",
		},
	}
}

