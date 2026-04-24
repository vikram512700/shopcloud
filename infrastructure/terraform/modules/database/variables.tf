variable "resource_group_name" {
  type = string
}

variable "location" {
  type = string
}

variable "postgres_server_name" {
  type = string
}

variable "postgres_admin_username" {
  type = string
}

variable "postgres_admin_password" {
  type      = string
  sensitive = true
}

variable "redis_name" {
  type = string
}

variable "cosmos_account_name" {
  type = string
}

variable "tags" {
  type = map(string)
}

