import assert from 'node:assert/strict';
import test from 'node:test';
import { AGENTS_55 } from '../data/agents55.js';
import { DEMO_USERS, WORKFLOWS_10, db } from '../data/seedStore.js';
import { calculateInternationalQuote } from '../utils/pricing.js';

test('PRD 8.2: 55 specialist agents (AG-001..AG-055) are registered with allowlisted tools', () => {
  assert.equal(AGENTS_55.length, 55);
  assert.equal(AGENTS_55[0]?.id, 'AG-001');
  assert.equal(AGENTS_55[54]?.id, 'AG-055');
  for (const agent of AGENTS_55) {
    assert.ok(agent.allowedTools.length > 0, `${agent.id} must have allowlisted tools`);
    assert.ok(agent.budgetLimitUsd > 0, `${agent.id} must have a positive budget limit`);
  }
});

test('PRD 9: All 10 business workflows (WF-01..WF-10) define approval gates', () => {
  assert.equal(WORKFLOWS_10.length, 10);
  for (const wf of WORKFLOWS_10) {
    assert.ok(wf.approvalGates.length > 0, `${wf.id} must define at least one approval gate`);
  }
});

test('Scenario E: International pricing engine computes integer minor units and regional tax', () => {
  const quoteIn = calculateInternationalQuote({
    serviceId: 'srv-website',
    currency: 'INR',
    complexity: 'standard',
    region: 'IN',
    addOns: [],
  });
  assert.equal(quoteIn.currency, 'INR');
  assert.equal(quoteIn.taxRatePercent, 18);
  assert.ok(Number.isInteger(quoteIn.totalMinor), 'Total must be stored as integer minor units');
  assert.ok(quoteIn.taxMinor > 0, 'India GST must be calculated');

  const quoteAe = calculateInternationalQuote({
    serviceId: 'srv-ads',
    currency: 'AED',
    complexity: 'growth',
    region: 'UAE',
    addOns: ['multilingual'],
  });
  assert.equal(quoteAe.taxRatePercent, 5);
  assert.ok(quoteAe.totalMinor > quoteAe.baseAmountMinor);
});

test('Scenario A: Client A and Client B belong to isolated tenants and separate clientIds', () => {
  const clientA = DEMO_USERS.find((u) => u.id === 'usr-client-a');
  const clientB = DEMO_USERS.find((u) => u.id === 'usr-client-b');
  assert.ok(clientA && clientB);
  assert.notEqual(clientA.tenantId, clientB.tenantId);
  assert.notEqual(clientA.clientId, clientB.clientId);

  const projB = db.projects.find((p) => p.id === 'proj-999');
  assert.ok(projB);
  assert.equal(projB.tenantId, clientB.tenantId);
  assert.notEqual(projB.tenantId, clientA.tenantId);
});

test('M08 Financial Rule: Invoices track ad spend pass-through separately from agency fee', () => {
  for (const inv of db.invoices) {
    assert.equal(
      inv.adSpendPassThroughMinor + inv.agencyFeeMinor,
      inv.subtotalMinor,
      `Invoice ${inv.invoiceNumber} must separate pass-through media spend from agency fee`
    );
  }
});
