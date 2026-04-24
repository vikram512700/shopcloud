# Azure Playground Guardrails

This project is designed to stay within KodeKloud Azure Playground limits.

## Hard rules reflected in Terraform

- Existing resource group only.
- Allowed regions only:
  - `West US`
  - `East US`
  - `Central US`
  - `South Central US`
- AKS:
  - one node pool
  - `Standard_D2s_v3` only
  - maximum 2 nodes
- ACR:
  - `Standard` SKU
- Log Analytics:
  - `PerGB2018`
  - 30-day retention
- PostgreSQL:
  - burstable only
  - no geo-redundant backup
- Cosmos DB:
  - provisioned capacity
  - periodic backup
  - local redundancy

## Recommended lab usage

- Run one environment profile per lab session.
- Reuse the playground-provided resource group.
- Current session resource group:
  - `kml_rg_main-42f9d74a9bd64076`
- KodeKloud lab sessions expire after a few hours, so update this value when a new session gives you a different resource group name.
- If a future change needs a larger SKU or extra regional topology, treat that as outside the sandbox and replace it with the closest permitted lab alternative.
