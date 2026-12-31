# Global Agency Platform (Agency OS)

End-to-end, multi-tenant full-stack platform implementing the **Master PRD — International AI Digital Growth & Technology Agency**.

## Workspace Structure
- `packages/design-tokens` — Replaceable brand identity (`defaultBrandConfig`) + PRD color, typography, spacing, and radius tokens
- `packages/types` — Shared TypeScript domain contracts (`Lead`, `Proposal`, `Project`, `Task`, `ApprovalItem`, `Invoice`, `AgentDefinition`, `WorkflowDefinition`, etc.)
- `database/migrations/001_initial_schema.sql` — PostgreSQL schema with UUIDs, UTC timestamps, minor-unit currency fields, `pgvector`, and append-only `audit_events`
- `database/policies/002_rls_tenant_isolation.sql` — PostgreSQL Row-Level Security (RLS) policies for strict tenant isolation
- `services/api` — Node.js + Express.js `/api/v1` backend with RBAC/session auth, 12-category service catalog, multi-currency quote engine, CRM, approvals, billing, 55-agent registry (`AG-001`..`AG-055`), and 10 workflows (`WF-01`..`WF-10`)
- `apps/web` — Responsive Next.js App Router frontend covering Public Website (`/`), Services & Quote Engine (`/services`), Client Portal (`/portal`), Admin OS (`/admin`), AI Workforce Console (`/ai`), and Employee & Dev Workspace (`/workspace`)

## Quick Start
```bash
npm install
npm run dev
```
- **Frontend:** `http://localhost:3000`
- **API:** `http://localhost:4000/api/v1`
- **Health Check:** `http://localhost:4000/health`
