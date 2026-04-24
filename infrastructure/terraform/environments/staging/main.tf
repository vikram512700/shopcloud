terraform {
  required_version = ">= 1.6.0"

  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 3.110"
    }
  }
}

provider "azurerm" {
  features {}
}

locals {
  tags = {
    environment = "staging"
    project     = "shopcloud"
  }
}

module "networking" {
  source              = "../../modules/networking"
  name_prefix         = "shopcloud-stg"
  resource_group_name = var.resource_group_name
  location            = var.location
  address_space       = "10.20.0.0/16"
  aks_subnet_prefix   = "10.20.1.0/24"
  data_subnet_prefix  = "10.20.2.0/24"
  tags                = local.tags
}

module "acr" {
  source              = "../../modules/acr"
  name                = "shopcloudstgacr"
  resource_group_name = module.networking.resource_group_name
  location            = var.location
  tags                = local.tags
}

module "aks" {
  source              = "../../modules/aks"
  cluster_name        = "shopcloud-stg-aks"
  resource_group_name = module.networking.resource_group_name
  location            = var.location
  dns_prefix          = "shopcloud-stg"
  kubernetes_version  = "1.29.2"
  node_vm_size        = "Standard_D2s_v3"
  node_count          = 1
  min_count           = 1
  max_count           = 2
  subnet_id           = module.networking.aks_subnet_id
  tags                = local.tags
}

module "keyvault" {
  source              = "../../modules/keyvault"
  name                = "shopcloud-stg-kv"
  resource_group_name = module.networking.resource_group_name
  location            = var.location
  tenant_id           = var.tenant_id
  tags                = local.tags
}

module "storage" {
  source              = "../../modules/storage"
  name                = "shopcloudstgstorage"
  resource_group_name = module.networking.resource_group_name
  location            = var.location
  tags                = local.tags
}

module "database" {
  source                  = "../../modules/database"
  resource_group_name     = module.networking.resource_group_name
  location                = var.location
  postgres_server_name    = "shopcloud-stg-psql"
  postgres_admin_username = var.postgres_admin_username
  postgres_admin_password = var.postgres_admin_password
  redis_name              = "shopcloud-stg-redis"
  cosmos_account_name     = "shopcloudstgmongo"
  tags                    = local.tags
}

module "monitoring" {
  source              = "../../modules/monitoring"
  workspace_name      = "shopcloud-stg-law"
  app_insights_name   = "shopcloud-stg-ai"
  resource_group_name = module.networking.resource_group_name
  location            = var.location
  tags                = local.tags
}
