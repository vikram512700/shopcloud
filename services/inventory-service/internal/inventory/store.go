package inventory

type Item struct {
	SKU       string `json:"sku"`
	Available int    `json:"available"`
	Reserved  int    `json:"reserved"`
}

func SeedInventory() map[string]*Item {
	return map[string]*Item{
		"sku-hoodie": {
			SKU:       "sku-hoodie",
			Available: 120,
			Reserved:  0,
		},
		"sku-sneakers": {
			SKU:       "sku-sneakers",
			Available: 85,
			Reserved:  0,
		},
		"sku-backpack": {
			SKU:       "sku-backpack",
			Available: 63,
			Reserved:  0,
		},
	}
}

