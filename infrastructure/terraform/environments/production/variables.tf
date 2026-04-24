variable "location" {
  type    = string
  default = "East US"

  validation {
    condition = contains([
      "West US",
      "East US",
      "Central US",
      "South Central US"
    ], var.location)
    error_message = "KodeKloud Azure Playground only allows West US, East US, Central US, or South Central US."
  }
}

variable "resource_group_name" {
  type        = string
  description = "Existing Azure Playground resource group name. This sandbox does not allow creating additional resource groups."
  default     = "kml_rg_main-42f9d74a9bd64076"
}

variable "tenant_id" {
  type    = string
  default = "00000000-0000-0000-0000-000000000000"
}

variable "postgres_admin_username" {
  type    = string
  default = "shopcloudadmin"
}

variable "postgres_admin_password" {
  type      = string
  sensitive = true
  default   = "ChangeThisPassword123!"
}
