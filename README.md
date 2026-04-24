# ShopCloud

ShopCloud is an Azure-first, cloud-native e-commerce platform scaffolded as a DevOps capstone. This repository is the primary `shopcloud` monorepo and includes service code, frontends, local development assets, Kubernetes manifests, Terraform, Ansible, monitoring configuration, and CI/CD definitions.

The companion GitOps repository is seeded in [shopcloud-gitops](C:/Users/vikra/OneDrive/Documents/New%20project/shopcloud-gitops) so the Argo CD transition can start without rethinking the deployment model later.

## KodeKloud Azure Playground Note

This repo now treats KodeKloud Azure Playground as a constrained sandbox:

- Only `West US`, `East US`, `Central US`, and `South Central US` are valid deployment regions.
- Terraform is written to use an existing resource group instead of creating a new one.
- AKS is limited to one node pool with `Standard_D2s_v3` nodes and a maximum of 2 nodes.
- ACR uses a permitted SKU, and managed services are sized to playground-safe defaults.

The full multi-environment ShopCloud architecture is still the target blueprint, but inside this lab the closest compliant approach is to apply one environment profile at a time inside the existing playground resource group.

## What is implemented

- Core monorepo layout for services, frontends, docs, infrastructure, scripts, and monitoring.
- Deployable service skeletons for all planned application components with consistent `GET /health`, `GET /ready`, and `GET /metrics` endpoints.
- A basic commerce slice for users, catalog, cart, orders, payments, and inventory.
- Local orchestration with Docker Compose for application services and core backing services.
- Azure DevOps and GitHub Actions pipeline definitions.
- Infrastructure foundations for Ansible, Terraform, Kubernetes, monitoring, GitOps, and DR runbooks.

## Repository layout

```text
.
├── docs
├── frontend
├── infrastructure
├── monitoring
├── scripts
├── services
├── shared
└── shopcloud-gitops
```

## Quick start

1. Copy `.env.example` to `.env` and adjust values if needed.
2. Start the local stack with `docker compose up --build`.
3. Open the customer UI on `http://localhost:3000` and the admin dashboard on `http://localhost:3001`.
4. Use the API gateway on `http://localhost:8000`.

## Environment model

- `dev`: fast iteration and lower-cost defaults.
- `staging`: production-like validation environment.
- `production`: managed Azure data services, approvals, and GitOps-controlled convergence.

## Core contracts

- REST APIs are versioned under `/api/v1`.
- All services publish `GET /health`, `GET /ready`, and `GET /metrics`.
- Asynchronous domain events are documented in [shared/events/catalog.md](C:/Users/vikra/OneDrive/Documents/New%20project/shared/events/catalog.md).

## Delivery model

- Azure DevOps is the primary build and deployment system.
- Terraform is the source of truth for Azure infrastructure.
- Argo CD becomes the source of truth for cluster reconciliation through `shopcloud-gitops`.
