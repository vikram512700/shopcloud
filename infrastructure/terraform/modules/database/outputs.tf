output "postgres_fqdn" {
  value = azurerm_postgresql_flexible_server.postgres.fqdn
}

output "redis_hostname" {
  value = azurerm_redis_cache.redis.hostname
}

output "cosmos_endpoint" {
  value = azurerm_cosmosdb_account.catalog.endpoint
}

