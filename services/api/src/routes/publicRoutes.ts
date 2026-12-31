import { Router } from 'express';
import { z } from 'zod';
import { COUNTRY_PROFILES, SERVICE_CATALOG, db, recordAudit } from '../data/seedStore.js';
import { calculateInternationalQuote } from '../utils/pricing.js';

export const publicRouter = Router();

publicRouter.get('/services', (_req, res) => {
  res.json({
    success: true,
    data: SERVICE_CATALOG,
    meta: { request_id: `req-${Date.now()}`, api_version: 'v1', total: SERVICE_CATALOG.length },
    error: null,
  });
});

publicRouter.get('/countries', (_req, res) => {
  res.json({
    success: true,
    data: COUNTRY_PROFILES,
    meta: { request_id: `req-${Date.now()}`, api_version: 'v1', total: COUNTRY_PROFILES.length },
    error: null,
  });
});

const quoteSchema = z.object({
  serviceId: z.string(),
  currency: z.enum(['USD', 'EUR', 'GBP', 'AED', 'INR']),
  complexity: z.enum(['standard', 'growth', 'enterprise']),
  region: z.enum(['US', 'EU', 'UK', 'UAE', 'IN']),
  addOns: z.array(z.string()).default([]),
  discountPercent: z.number().min(0).max(30).optional(),
});

publicRouter.post('/services/quote', (req, res) => {
  const parsed = quoteSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      success: false,
      data: null,
      meta: { request_id: `req-${Date.now()}`, api_version: 'v1' },
      error: { code: 'VALIDATION_ERROR', message: parsed.error.issues[0]?.message || 'Invalid quote input' },
    });
    return;
  }

  try {
    const quote = calculateInternationalQuote(parsed.data);
    res.json({
      success: true,
      data: quote,
      meta: { request_id: `req-${Date.now()}`, api_version: 'v1' },
      error: null,
    });
  } catch (err) {
    res.status(404).json({
      success: false,
      data: null,
      meta: { request_id: `req-${Date.now()}`, api_version: 'v1' },
      error: { code: 'NOT_FOUND', message: (err as Error).message },
    });
  }
});

const publicLeadSchema = z.object({
  source: z.enum(['website', 'free_audit', 'referral', 'campaign']).default('website'),
  name: z.string().min(2),
  email: z.string().email(),
  company: z.string().min(1),
  country: z.string().min(2).default('US'),
  timezone: z.string().default('UTC'),
  serviceInterest: z.string().min(2),
  budgetCurrency: z.enum(['USD', 'EUR', 'GBP', 'AED', 'INR']).default('USD'),
  estimatedBudgetMinor: z.number().int().nonnegative().default(500000),
  consentMarketing: z.boolean().refine((v) => v === true, {
    message: 'Consent is required to submit a request.',
  }),
});

publicRouter.post('/public/leads', (req, res) => {
  const parsed = publicLeadSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      success: false,
      data: null,
      meta: { request_id: `req-${Date.now()}`, api_version: 'v1' },
      error: { code: 'VALIDATION_ERROR', message: parsed.error.issues[0]?.message || 'Invalid lead submission' },
    });
    return;
  }

  const duplicate = db.leads.find(
    (l) => l.email.toLowerCase() === parsed.data.email.toLowerCase()
  );

  const aiScore = parsed.data.estimatedBudgetMinor >= 500000 ? 86 : 68;
  const newLead = {
    id: `lead-${Date.now()}`,
    tenantId: 'tenant-agency-1',
    ...parsed.data,
    stage: aiScore >= 75 ? ('qualified' as const) : ('new' as const),
    aiQualificationScore: aiScore,
    aiSummary: duplicate
      ? `Returning prospect (duplicate email matched ${duplicate.id}). Auto-triaged by AG-008 Lead Qualifier.`
      : `Auto-qualified by AG-008 Lead Qualifier. Recommended next step: Consultation & Proposal Draft.`,
    createdAt: new Date().toISOString(),
  };

  db.leads.unshift(newLead);
  recordAudit('tenant-agency-1', 'public-form', parsed.data.email, 'lead.created', 'lead', newLead.id);

  res.status(201).json({
    success: true,
    data: newLead,
    meta: { request_id: `req-${Date.now()}`, api_version: 'v1' },
    error: null,
  });
});
