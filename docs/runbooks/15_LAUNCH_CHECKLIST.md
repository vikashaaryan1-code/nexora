# 15 — Production Launch Checklist (PRD Section 14.3 & 20)

## Functional Quality
- [ ] All P0 workflows (`WF-01` Lead-to-Customer, `WF-02` Onboarding, `WF-03` Competitor Ads, `WF-07` Dev Factory) pass E2E tests.
- [ ] Versioned proposals & contracts never silently overwrite accepted records.

## Security & Tenant Isolation
- [ ] PostgreSQL RLS (`002_rls_tenant_isolation.sql`) enabled and forced on all tenant tables.
- [ ] Scenario A verified: Client A cannot retrieve Client B projects, files, invoices, or AI context.
- [ ] All external integration tokens encrypted; default RBAC policy is deny.

## Financial & Governance Readiness
- [ ] Ad spend pass-through tracked separately from agency fee and agency revenue.
- [ ] Human & client approval gates enforced before live ad spend or production deployment.
- [ ] Append-only `audit_events` verified for login, approvals, payments, and AI runs.

## Operational Readiness
- [ ] Automated encrypted PostgreSQL backups + restore drill verified.
- [ ] Monitoring, alerting, and rollback runbooks tested.
