# ShopCloud Architecture Overview

## Platform shape

ShopCloud uses a polyglot microservice architecture:

- `web-ui`: React storefront.
- `admin-dashboard`: Vue operations console.
- `mobile-api-gateway`: Node.js entry point for mobile and edge clients.
- Core services: user, catalog, cart, order, payment, inventory.
- Supporting services: notification and recommendation.

## Runtime model

- Local development uses Docker Compose.
- Azure Kubernetes Service becomes the primary runtime in shared environments.
- Terraform owns Azure resources.
- Argo CD owns Kubernetes reconciliation after GitOps adoption.

## Data model defaults

- PostgreSQL Flexible Server for relational data.
- Azure Cache for Redis for session and ephemeral cart state.
- Cosmos DB with Mongo API for catalog-style documents.
- Elastic Cloud on Azure for search.
- RabbitMQ on AKS for asynchronous event flows.

## Environment boundaries

- `dev`: reduced-scale testing and rapid feedback.
- `staging`: release validation with production-like topology.
- `production`: managed data services, protected branches, approvals, and DR.

