variable "name_prefix" {
  type = string
}

variable "resource_group_name" {
  type = string
}

variable "location" {
  type = string
}

variable "address_space" {
  type = string
}

variable "aks_subnet_prefix" {
  type = string
}

variable "data_subnet_prefix" {
  type = string
}

variable "tags" {
  type = map(string)
}

