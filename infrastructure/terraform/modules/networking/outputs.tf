output "resource_group_name" {
  value = data.azurerm_resource_group.this.name
}

output "aks_subnet_id" {
  value = azurerm_subnet.aks.id
}

output "data_subnet_id" {
  value = azurerm_subnet.data.id
}
