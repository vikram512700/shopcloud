variable "cluster_name" {
  type = string
}

variable "resource_group_name" {
  type = string
}

variable "location" {
  type = string
}

variable "dns_prefix" {
  type = string
}

variable "kubernetes_version" {
  type = string
}

variable "node_vm_size" {
  type = string

  validation {
    condition     = var.node_vm_size == "Standard_D2s_v3"
    error_message = "KodeKloud Azure Playground only allows AKS agent VM size Standard_D2s_v3."
  }
}

variable "node_count" {
  type = number

  validation {
    condition     = var.node_count >= 1 && var.node_count <= 2
    error_message = "KodeKloud Azure Playground allows a maximum of 2 AKS nodes."
  }
}

variable "min_count" {
  type = number

  validation {
    condition     = var.min_count >= 1 && var.min_count <= 2
    error_message = "KodeKloud Azure Playground allows AKS min_count between 1 and 2."
  }
}

variable "max_count" {
  type = number

  validation {
    condition     = var.max_count >= 1 && var.max_count <= 2
    error_message = "KodeKloud Azure Playground allows AKS max_count between 1 and 2."
  }
}

variable "subnet_id" {
  type = string
}

variable "tags" {
  type = map(string)
}
