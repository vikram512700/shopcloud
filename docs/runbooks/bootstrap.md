# Bootstrap Runbook

## Local startup

1. Copy `.env.example` to `.env`.
2. Run `docker compose up --build`.
3. Verify:
   - `GET /health` on each service
   - `GET /api/v1/platform/summary` on the gateway
   - UI pages load on ports `3000` and `3001`

## Shared environment bootstrap

1. Apply Terraform for the target environment.
2. Configure Azure DevOps service connections and variable groups.
3. Sync secrets from Azure Key Vault.
4. Apply base Kubernetes platform components.
5. Deploy application images through pipeline or GitOps.

## KodeKloud Azure Playground constraints

- Use an existing resource group only. Do not add a new one.
- Keep deployments in `West US`, `East US`, `Central US`, or `South Central US`.
- Treat `dev`, `staging`, and `production` folders as alternative lab profiles. In the playground, apply one profile at a time rather than trying to stand up the full multi-environment topology at once.
- There is no real billing risk in this sandbox, but unsupported regions, SKUs, or oversized resources will still fail.


## Operational checks

- `scripts/health-check.sh`
- `scripts/security-audit.sh`
- `scripts/backup.sh`
