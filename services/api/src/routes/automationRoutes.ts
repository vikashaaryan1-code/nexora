import { Router } from 'express';
import { z } from 'zod';
import { CurrencyCode, DocumentType } from '@agency/types';
import { PRICING_PLANS } from '../data/pricingPlans.js';
import { EXCHANGE_RATES_FROM_USD, db, recordAudit } from '../data/seedStore.js';
import { AuthenticatedRequest, requireAuth } from '../middleware/auth.js';
import { DOCUMENT_TYPE_META, buildDocumentRecord } from '../utils/documentGenerator.js';
import { formatMinorCurrency } from '../utils/pricing.js';

export const automationRouter = Router();

// Seed 2 initial official documents once if empty
if (db.documents.length === 0) {
  db.documents.push(
    buildDocumentRecord({
      tenantId: 'tenant-agency-1',
      clientId: 'client-a',
      documentType: 'project_completion_certificate',
      recipientName: 'Aurora Lux Skincare',
      recipientEmail: 'client@auroralux.com',
      recipientRoleOrCompany: 'Global Shopify + AI Competitor Ad Intelligence Engine',
      currency: 'USD',
      amountMinor: 1200000,
      metadata: {
        'Deliverables Verified': 'Shopify Plus Storefront, WF-03 Ad Engine, GA4 CAPI',
        'QA Pass Score': '99.4 / 100',
        'Tenant Isolation': 'PostgreSQL RLS Verified',
      },
    }),
    buildDocumentRecord({
      tenantId: 'tenant-agency-1',
      documentType: 'offer_letter',
      recipientName: 'Rohan Kapoor',
      recipientEmail: 'rohan@agency.ai',
      recipientRoleOrCompany: 'Lead Full-Stack Architect (Engineering)',
      currency: 'INR',
      amountMinor: 360000000,
      metadata: {
        'Work Mode': 'Global Remote / Hybrid',
        'Department': 'Engineering & AI Factory',
        'Reporting To': 'Chief Technology Officer',
      },
    }),
    buildDocumentRecord({
      tenantId: 'tenant-agency-1',
      documentType: 'salary_slip',
      recipientName: 'Rohan Kapoor',
      recipientEmail: 'rohan@agency.ai',
      recipientRoleOrCompany: 'EMP-002 • Lead Full-Stack Architect',
      currency: 'INR',
      amountMinor: 30000000,
      metadata: {
        'Pay Period': 'December 2026',
        'UAN (EPFO)': '1014-8829-3301',
        'PAN': 'ABCPR****K',
        'Payment Mode': 'NEFT • HDFC Bank',
      },
    })
  );
}

// =========================================================================
// PUBLIC PRICING PLANS (A-TO-Z: MONTHLY + ONE-TIME + HYBRID)
// =========================================================================
automationRouter.get('/pricing-plans', (req, res) => {
  const billingCycle = typeof req.query.billingCycle === 'string' ? req.query.billingCycle : 'all';
  const category = typeof req.query.category === 'string' ? req.query.category : 'all';
  const currency = (typeof req.query.currency === 'string' ? req.query.currency : 'USD') as CurrencyCode;
  const rate = EXCHANGE_RATES_FROM_USD[currency] ?? 1;

  const filtered = PRICING_PLANS.filter((plan) => {
    if (billingCycle !== 'all' && plan.billingCycle !== billingCycle) return false;
    if (category !== 'all' && plan.category !== category) return false;
    return true;
  }).map((plan) => {
    const convertedMinor = Math.round(plan.priceUsdMinor * rate);
    const annualMonthlyMinor = plan.annualDiscountPercent
      ? Math.round(convertedMinor * (1 - plan.annualDiscountPercent / 100))
      : convertedMinor;
    return {
      ...plan,
      displayCurrency: currency,
      convertedPriceMinor: convertedMinor,
      formattedPrice: formatMinorCurrency(convertedMinor, currency),
      formattedAnnualMonthlyPrice: formatMinorCurrency(annualMonthlyMinor, currency),
    };
  });

  res.json({
    success: true,
    data: filtered,
    meta: { request_id: `req-${Date.now()}`, api_version: 'v1', total: filtered.length },
    error: null,
  });
});

// Public document types metadata
automationRouter.get('/documents/types', (_req, res) => {
  const types = Object.entries(DOCUMENT_TYPE_META).map(([type, meta]) => ({
    type,
    ...meta,
  }));
  res.json({
    success: true,
    data: types,
    meta: { request_id: `req-${Date.now()}`, api_version: 'v1', total: types.length },
    error: null,
  });
});

// Public certificate & letter verification
automationRouter.get('/documents/verify/:code', (req, res) => {
  const code = req.params.code.trim().toUpperCase();
  const doc = db.documents.find((d) => d.verificationCode.toUpperCase() === code);
  if (!doc) {
    res.status(404).json({
      success: false,
      data: null,
      meta: { request_id: `req-${Date.now()}`, api_version: 'v1' },
      error: { code: 'VERIFICATION_NOT_FOUND', message: `No issued document found for code ${code}.` },
    });
    return;
  }

  res.json({
    success: true,
    data: {
      verified: doc.status !== 'revoked',
      verificationCode: doc.verificationCode,
      documentLabel: doc.documentLabel,
      title: doc.title,
      recipientName: doc.recipientName,
      recipientRoleOrCompany: doc.recipientRoleOrCompany,
      issueDate: doc.issueDate,
      signatoryName: doc.signatoryName,
      status: doc.status,
    },
    meta: { request_id: `req-${Date.now()}`, api_version: 'v1' },
    error: null,
  });
});

// =========================================================================
// PROTECTED DOCUMENT & CERTIFICATE STUDIO + ZERO-TOUCH AUTOPILOT
// =========================================================================

automationRouter.get('/documents', requireAuth, (req: AuthenticatedRequest, res) => {
  const user = req.user!;
  const rows = db.documents.filter((d) => {
    if (d.tenantId !== user.tenantId) return false;
    if (user.clientId && d.clientId !== user.clientId) return false;
    return true;
  });
  res.json({
    success: true,
    data: rows,
    meta: { request_id: req.requestId || 'req-docs', api_version: 'v1', total: rows.length },
    error: null,
  });
});

const generateDocSchema = z.object({
  documentType: z.enum([
    'offer_letter',
    'salary_slip',
    'payment_receipt',
    'id_card',
    'appointment_letter',
    'experience_letter',
    'internship_certificate',
    'form16_tax_certificate',
    'project_completion_certificate',
    'client_welcome_letter',
    'msa_nda_contract',
    'sla_security_certificate',
    'ai_roi_audit_certificate',
    'agency_authorization_letter',
  ]),
  recipientName: z.string().min(2),
  recipientEmail: z.string().email(),
  recipientRoleOrCompany: z.string().min(2),
  title: z.string().optional(),
  summary: z.string().optional(),
  effectiveDate: z.string().optional(),
  validUntil: z.string().optional(),
  currency: z.enum(['USD', 'EUR', 'GBP', 'AED', 'INR']).optional(),
  amountMinor: z.number().int().nonnegative().optional(),
  metadata: z.record(z.string()).optional(),
});

automationRouter.post('/documents/generate', requireAuth, (req: AuthenticatedRequest, res) => {
  const parsed = generateDocSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      success: false,
      data: null,
      meta: { request_id: req.requestId || 'req-doc-err', api_version: 'v1' },
      error: { code: 'VALIDATION_ERROR', message: parsed.error.issues[0]?.message || 'Invalid document payload.' },
    });
    return;
  }

  const tenantId = req.user!.tenantId;
  const doc = buildDocumentRecord({
    tenantId,
    clientId: req.user!.clientId,
    ...parsed.data,
  });

  db.documents.unshift(doc);
  recordAudit(tenantId, req.user!.id, req.user!.name, 'document.generated', 'document', doc.id);

  res.status(201).json({
    success: true,
    data: doc,
    meta: { request_id: req.requestId || 'req-doc-ok', api_version: 'v1' },
    error: null,
  });
});

// PRD 10.1: Document Revocation Control (immutable audit + instant verification update)
automationRouter.post('/documents/:id/revoke', requireAuth, (req: AuthenticatedRequest, res) => {
  const user = req.user!;
  const doc = db.documents.find((d) => d.id === req.params.id && d.tenantId === user.tenantId);
  if (!doc) {
    res.status(404).json({
      success: false,
      data: null,
      meta: { request_id: req.requestId || 'req-doc-404', api_version: 'v1' },
      error: { code: 'NOT_FOUND', message: 'Document not found.' },
    });
    return;
  }
  doc.status = 'revoked';
  recordAudit(user.tenantId, user.id, user.name, 'document.revoked', 'document', doc.id);
  res.json({
    success: true,
    data: doc,
    meta: { request_id: req.requestId || 'req-doc-rev', api_version: 'v1' },
    error: null,
  });
});

const bulkPackSchema = z.object({
  packType: z.enum(['client_onboarding_pack', 'hr_employee_pack', 'project_handover_pack']),
  recipientName: z.string().min(2),
  recipientEmail: z.string().email(),
  recipientRoleOrCompany: z.string().min(2),
  currency: z.enum(['USD', 'EUR', 'GBP', 'AED', 'INR']).default('USD'),
  amountMinor: z.number().int().nonnegative().default(199900),
});

automationRouter.post('/documents/bulk-pack', requireAuth, (req: AuthenticatedRequest, res) => {
  const parsed = bulkPackSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      success: false,
      data: null,
      meta: { request_id: req.requestId || 'req-pack-err', api_version: 'v1' },
      error: { code: 'VALIDATION_ERROR', message: parsed.error.issues[0]?.message || 'Invalid bulk pack input.' },
    });
    return;
  }

  const tenantId = req.user!.tenantId;
  const packMap: Record<typeof parsed.data.packType, DocumentType[]> = {
    client_onboarding_pack: ['client_welcome_letter', 'msa_nda_contract', 'agency_authorization_letter', 'sla_security_certificate'],
    hr_employee_pack: ['offer_letter', 'salary_slip', 'appointment_letter'],
    project_handover_pack: ['project_completion_certificate', 'ai_roi_audit_certificate', 'sla_security_certificate'],
  };

  const generated = packMap[parsed.data.packType].map((docType) => {
    const doc = buildDocumentRecord({
      tenantId,
      clientId: req.user!.clientId,
      documentType: docType,
      recipientName: parsed.data.recipientName,
      recipientEmail: parsed.data.recipientEmail,
      recipientRoleOrCompany: parsed.data.recipientRoleOrCompany,
      currency: parsed.data.currency,
      amountMinor: parsed.data.amountMinor,
      metadata: {
        'Pack Type': parsed.data.packType,
        'Generated By': 'Zero-Touch Document Engine',
      },
    });
    db.documents.unshift(doc);
    return doc;
  });

  recordAudit(tenantId, req.user!.id, req.user!.name, `document.bulk_pack.${parsed.data.packType}`, 'document_pack', generated[0]?.id || 'pack');

  res.status(201).json({
    success: true,
    data: generated,
    meta: { request_id: req.requestId || 'req-pack-ok', api_version: 'v1', total: generated.length },
    error: null,
  });
});

// =========================================================================
// ZERO-TOUCH END-TO-END AUTOPILOT ENGINE
// =========================================================================
const autopilotSchema = z.object({
  clientName: z.string().min(2),
  clientEmail: z.string().email(),
  company: z.string().min(2),
  planId: z.string().default('plan-m-flagship-ai'),
  currency: z.enum(['USD', 'EUR', 'GBP', 'AED', 'INR']).default('USD'),
  country: z.string().default('US'),
  autoMarkCompleted: z.boolean().default(true),
});

automationRouter.post('/automations/autopilot', requireAuth, (req: AuthenticatedRequest, res) => {
  const parsed = autopilotSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      success: false,
      data: null,
      meta: { request_id: req.requestId || 'req-auto-err', api_version: 'v1' },
      error: { code: 'VALIDATION_ERROR', message: parsed.error.issues[0]?.message || 'Invalid autopilot input.' },
    });
    return;
  }

  const tenantId = req.user!.tenantId;
  const plan = PRICING_PLANS.find((p) => p.id === parsed.data.planId) || PRICING_PLANS[3]!;
  const rate = EXCHANGE_RATES_FROM_USD[parsed.data.currency] ?? 1;
  const subtotalMinor = Math.round(plan.priceUsdMinor * rate);
  const taxMinor = Math.round(subtotalMinor * 0.1);
  const totalMinor = subtotalMinor + taxMinor;
  const nowIso = new Date().toISOString();
  const stamp = Date.now();

  // 1. Lead Created & AI Qualified
  const leadId = `lead-auto-${stamp}`;
  db.leads.unshift({
    id: leadId,
    tenantId,
    source: 'website',
    name: parsed.data.clientName,
    email: parsed.data.clientEmail,
    company: parsed.data.company,
    country: parsed.data.country,
    timezone: 'UTC',
    serviceInterest: `${plan.name} (${plan.billingCycle})`,
    budgetCurrency: parsed.data.currency,
    estimatedBudgetMinor: totalMinor,
    stage: 'won',
    aiQualificationScore: 95,
    aiSummary: `Autopilot qualified & closed-won by AG-008 + AG-012 for ${plan.name}.`,
    consentMarketing: true,
    createdAt: nowIso,
  });

  // 2. Proposal Generated & Accepted
  const proposalId = `prop-auto-${stamp}`;
  db.proposals.unshift({
    id: proposalId,
    tenantId,
    leadId,
    clientName: parsed.data.company,
    title: `${plan.name} — ${parsed.data.company}`,
    version: 1,
    status: 'accepted',
    currency: parsed.data.currency,
    subtotalMinor,
    taxMinor,
    totalMinor,
    scopeItems: plan.includedServices,
    validUntil: new Date(stamp + 14 * 86400000).toISOString().slice(0, 10),
    createdAt: nowIso,
  });

  // 3. Invoice Issued & Reconciled
  const invoiceId = `inv-auto-${stamp}`;
  db.invoices.unshift({
    id: invoiceId,
    tenantId,
    clientId: req.user!.clientId || 'client-a',
    clientName: parsed.data.company,
    invoiceNumber: `INV-${new Date().getFullYear()}-${String(stamp).slice(-4)}`,
    currency: parsed.data.currency,
    subtotalMinor,
    taxMinor,
    totalMinor,
    adSpendPassThroughMinor: 0,
    agencyFeeMinor: subtotalMinor,
    status: 'paid',
    dueDate: nowIso.slice(0, 10),
    issuedAt: nowIso.slice(0, 10),
  });

  // 4. Project & Department Tasks Provisioned
  const projectId = `proj-auto-${stamp}`;
  const isMobileOrWeb = plan.category === 'mobile_software' || plan.category === 'web_ecommerce';
  db.projects.unshift({
    id: projectId,
    tenantId,
    clientId: req.user!.clientId || 'client-a',
    clientName: parsed.data.company,
    name: `${plan.name} — ${parsed.data.company}`,
    projectType: isMobileOrWeb ? 'mobile_app' : 'ai_automation',
    status: parsed.data.autoMarkCompleted ? 'completed' : 'active',
    currency: parsed.data.currency,
    budgetMinor: totalMinor,
    progressPercent: parsed.data.autoMarkCompleted ? 100 : 35,
    startDate: nowIso.slice(0, 10),
    targetDeliveryDate: new Date(stamp + 21 * 86400000).toISOString().slice(0, 10),
  });

  const taskTemplates = [
    { title: `Kickoff & Strategy Blueprint (${plan.code})`, dept: 'Strategy', assignee: 'AG-001 Chief Strategy Orchestrator', type: 'ai_agent' as const },
    { title: `Core Delivery & Implementation (${plan.name})`, dept: 'Engineering', assignee: 'Rohan Kapoor', type: 'human' as const },
    { title: `AI Competitor & SEO/AEO Intelligence Sweep`, dept: 'Growth', assignee: 'AG-024 Competitor Ad Finder', type: 'ai_agent' as const },
    { title: `Automated QA, Security & Compliance Verification`, dept: 'Security', assignee: 'AG-041 Cloud & Security Engineer', type: 'ai_agent' as const },
  ];

  for (const [idx, t] of taskTemplates.entries()) {
    db.tasks.unshift({
      id: `task-auto-${stamp}-${idx}`,
      tenantId,
      projectId,
      title: t.title,
      department: t.dept,
      status: parsed.data.autoMarkCompleted ? 'Done' : idx === 0 ? 'Done' : 'In Progress',
      priority: 'high',
      assigneeType: t.type,
      assigneeName: t.assignee,
      dueDate: new Date(stamp + (idx + 3) * 86400000).toISOString().slice(0, 10),
      estimatedHours: 8,
    });
  }

  // 5. AI Agent Runs Logged
  db.agentRuns.unshift({
    id: `run-auto-${stamp}`,
    tenantId,
    agentId: 'AG-052',
    agentName: 'Workflow Orchestrator',
    workflowId: 'WF-01',
    status: 'completed',
    inputSummary: `Zero-Touch Autopilot for ${parsed.data.company} (${plan.name})`,
    outputSummary: 'Provisioned Lead, Accepted Proposal, Paid Invoice, Project, Tasks, and Official Documents.',
    toolCalls: [
      { tool: 'crm.qualify_lead', status: 'success', durationMs: 140 },
      { tool: 'billing.issue_and_reconcile', status: 'success', durationMs: 210 },
      { tool: 'docs.generate_pack', status: 'success', durationMs: 190 },
    ],
    costUsd: 0.42,
    startedAt: nowIso,
    completedAt: nowIso,
  });

  // 6. Auto-Generate Official Letters & Certificates
  const docTypesToIssue: DocumentType[] = parsed.data.autoMarkCompleted
    ? ['client_welcome_letter', 'msa_nda_contract', 'sla_security_certificate', 'project_completion_certificate']
    : ['client_welcome_letter', 'msa_nda_contract', 'sla_security_certificate'];

  const documentsGenerated = docTypesToIssue.map((documentType) => {
    const doc = buildDocumentRecord({
      tenantId,
      clientId: req.user!.clientId || 'client-a',
      documentType,
      recipientName: parsed.data.clientName,
      recipientEmail: parsed.data.clientEmail,
      recipientRoleOrCompany: `${parsed.data.company} — ${plan.name}`,
      currency: parsed.data.currency,
      amountMinor: totalMinor,
      metadata: {
        'Plan Code': `${plan.code} (${plan.billingCycle})`,
        'Proposal ID': proposalId,
        'Invoice ID': invoiceId,
        'Project ID': projectId,
      },
    });
    db.documents.unshift(doc);
    return doc;
  });

  recordAudit(tenantId, req.user!.id, req.user!.name, 'autopilot.executed', 'project', projectId);

  res.status(201).json({
    success: true,
    data: {
      runId: `auto-${stamp}`,
      leadId,
      proposalId,
      invoiceId,
      projectId,
      tasksCreated: taskTemplates.length,
      documentsGenerated,
      agentRunsTriggered: 1,
      completedSteps: [
        'Lead captured & AI-scored (95/100)',
        `Proposal ${proposalId} auto-generated & accepted`,
        `Invoice ${invoiceId} issued & reconciled`,
        `Project ${projectId} + ${taskTemplates.length} tasks provisioned`,
        `Issued ${documentsGenerated.length} verifiable Letters & Certificates`,
      ],
      createdAt: nowIso,
    },
    meta: { request_id: req.requestId || 'req-autopilot', api_version: 'v1' },
    error: null,
  });
});
