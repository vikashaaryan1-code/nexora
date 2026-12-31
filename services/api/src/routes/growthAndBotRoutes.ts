import { Router } from 'express';
import { z } from 'zod';
import { PRICING_PLANS } from '../data/pricingPlans.js';
import { db, recordAudit } from '../data/seedStore.js';
import { AuthenticatedRequest, requireAnyPermission, requireAuth } from '../middleware/auth.js';
import { getAutonomousGrowthStatus, runAutonomousGrowthCycle } from '../services/autonomousGrowthEngine.js';
import { generateGeoContentPack, getGeoDashboardStatus, runGeoAudit } from '../services/geoEngine.js';
import {
  acknowledgeComplianceObligation,
  advancePayrollBatch,
  calculateAndLogCommission,
  getComplianceRegister,
  getPayrollAndCommissions,
} from '../services/prdGovernanceEngine.js';
import {
  getFounderAndLeadership,
  updateFounderProfile,
  updateLeadershipRole,
} from '../services/founderLeadershipEngine.js';
import {
  getFunnel2027State,
  sendAiAdSignal,
  subscribeFunnelLeadMagnet,
  triggerRetentionCampaign,
} from '../services/funnel2027Engine.js';

export const growthAndBotRouter = Router();

// =========================================================================
// 1. DYNAMIC LANDING BANNERS CMS (ADMIN EDITABLE)
// =========================================================================
export interface MarketingBanner {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  discountCode?: string;
  discountPercent?: number;
  ctaText: string;
  ctaHref: string;
  image: string;
  active: boolean;
}

const BANNERS_STORE: MarketingBanner[] = [
  {
    id: 'ban-2027-launch',
    badge: 'GRAND LAUNCH • JANUARY 1, 2027',
    title: '20% OFF All One-Time Websites, Mobile Apps & AI Automation',
    subtitle: 'Use code LAUNCH20 at checkout. Includes Bharat & Bihar GST Invoice, Source Code & Completion Certificate.',
    discountCode: 'LAUNCH20',
    discountPercent: 20,
    ctaText: 'Claim 20% Launch Offer',
    ctaHref: '/pricing',
    image: '/images/launch-2027-hero.jpg',
    active: true,
  },
  {
    id: 'ban-monthly-10',
    badge: 'THIS MONTH SPECIAL • 10% OFF',
    title: '10% OFF Monthly SEO, Social Media & Performance Ads Retainers',
    subtitle: 'Use code MONTH10. Dedicated Strategist + 55 AI Agents + Weekly Competitor Ad Spy.',
    discountCode: 'MONTH10',
    discountPercent: 10,
    ctaText: 'Explore Monthly Plans',
    ctaHref: '/pricing',
    image: '/images/social-media-studio.jpg',
    active: true,
  },
];

growthAndBotRouter.get('/cms/banners', (_req, res) => {
  res.json({
    success: true,
    data: BANNERS_STORE,
    meta: { request_id: `req-${Date.now()}`, api_version: 'v1', total: BANNERS_STORE.length },
    error: null,
  });
});

growthAndBotRouter.post('/cms/banners', requireAuth, requireAnyPermission(['*']), (req: AuthenticatedRequest, res) => {
  const { badge, title, subtitle, discountCode, discountPercent, ctaText, ctaHref, image } = req.body || {};
  if (!title || !subtitle) {
    res.status(400).json({ success: false, data: null, meta: { request_id: 'req-err', api_version: 'v1' }, error: { code: 'VALIDATION_ERROR', message: 'title and subtitle required.' } });
    return;
  }
  const banner: MarketingBanner = {
    id: `ban-${Date.now()}`,
    badge: badge || 'PROMO OFFER',
    title,
    subtitle,
    discountCode: discountCode || undefined,
    discountPercent: typeof discountPercent === 'number' ? discountPercent : undefined,
    ctaText: ctaText || 'View Plans',
    ctaHref: ctaHref || '/pricing',
    image: image || '/images/launch-2027-hero.jpg',
    active: true,
  };
  BANNERS_STORE.unshift(banner);
  recordAudit(req.user!.tenantId, req.user!.id, req.user!.name, 'cms.banner.created', 'banner', banner.id);
  res.status(201).json({ success: true, data: banner, meta: { request_id: `req-${Date.now()}`, api_version: 'v1' }, error: null });
});

growthAndBotRouter.patch('/cms/banners/:id', requireAuth, requireAnyPermission(['*']), (req: AuthenticatedRequest, res) => {
  const banner = BANNERS_STORE.find((b) => b.id === req.params.id);
  if (!banner) {
    res.status(404).json({ success: false, data: null, meta: { request_id: 'req-404', api_version: 'v1' }, error: { code: 'NOT_FOUND', message: 'Banner not found.' } });
    return;
  }
  if (typeof req.body?.title === 'string') banner.title = req.body.title;
  if (typeof req.body?.subtitle === 'string') banner.subtitle = req.body.subtitle;
  if (typeof req.body?.discountCode === 'string') banner.discountCode = req.body.discountCode;
  if (typeof req.body?.discountPercent === 'number') banner.discountPercent = req.body.discountPercent;
  if (typeof req.body?.active === 'boolean') banner.active = req.body.active;
  recordAudit(req.user!.tenantId, req.user!.id, req.user!.name, 'cms.banner.updated', 'banner', banner.id);
  res.json({ success: true, data: banner, meta: { request_id: `req-${Date.now()}`, api_version: 'v1' }, error: null });
});

// =========================================================================
// 2. DISCOUNT COUPONS (2%, 5%, 10%, 20% + ADMIN CUSTOM)
// =========================================================================
export interface DiscountCoupon {
  code: string;
  discountPercent: number;
  label: string;
  active: boolean;
}

const COUPONS_STORE: DiscountCoupon[] = [
  { code: 'SAVE2', discountPercent: 2, label: '2% Instant UPI / Quick Pay Discount', active: true },
  { code: 'SAVE5', discountPercent: 5, label: '5% Partner Referral Discount', active: true },
  { code: 'MONTH10', discountPercent: 10, label: '10% Monthly Retainer Launch Offer', active: true },
  { code: 'LAUNCH20', discountPercent: 20, label: '20% Jan 1, 2027 Grand Launch Offer', active: true },
];

growthAndBotRouter.get('/coupons', (_req, res) => {
  res.json({ success: true, data: COUPONS_STORE.filter((c) => c.active), meta: { request_id: `req-${Date.now()}`, api_version: 'v1' }, error: null });
});

growthAndBotRouter.post('/coupons', requireAuth, requireAnyPermission(['*']), (req: AuthenticatedRequest, res) => {
  const code = String(req.body?.code || '').trim().toUpperCase();
  const discountPercent = Number(req.body?.discountPercent || 0);
  const label = String(req.body?.label || `${discountPercent}% Special Offer`);
  if (!code || discountPercent <= 0 || discountPercent > 50) {
    res.status(400).json({ success: false, data: null, meta: { request_id: 'req-err', api_version: 'v1' }, error: { code: 'VALIDATION_ERROR', message: 'Valid code and discountPercent (1-50) required.' } });
    return;
  }
  const existing = COUPONS_STORE.find((c) => c.code === code);
  if (existing) {
    existing.discountPercent = discountPercent;
    existing.label = label;
    existing.active = true;
    res.json({ success: true, data: existing, meta: { request_id: `req-${Date.now()}`, api_version: 'v1' }, error: null });
    return;
  }
  const created = { code, discountPercent, label, active: true };
  COUPONS_STORE.unshift(created);
  res.status(201).json({ success: true, data: created, meta: { request_id: `req-${Date.now()}`, api_version: 'v1' }, error: null });
});

growthAndBotRouter.post('/coupons/validate', (req, res) => {
  const code = String(req.body?.code || '').trim().toUpperCase();
  const coupon = COUPONS_STORE.find((c) => c.code === code && c.active);
  if (!coupon) {
    res.status(404).json({ success: false, data: null, meta: { request_id: `req-${Date.now()}`, api_version: 'v1' }, error: { code: 'INVALID_COUPON', message: 'Coupon code is invalid or expired.' } });
    return;
  }
  res.json({ success: true, data: coupon, meta: { request_id: `req-${Date.now()}`, api_version: 'v1' }, error: null });
});

// =========================================================================
// 3. AFFILIATE PARTNER & REFERRAL PROGRAM
// =========================================================================
export interface AffiliatePartner {
  id: string;
  name: string;
  email: string;
  city: string;
  referralCode: string;
  commissionPercent: number;
  referralsCount: number;
  earningsInrMinor: number;
  status: 'active';
  createdAt: string;
}

const PARTNERS_STORE: AffiliatePartner[] = [
  {
    id: 'aff-101',
    name: 'Ankit Verma (Patna Digital Hub)',
    email: 'ankit@biharpartners.in',
    city: 'Patna, Bihar',
    referralCode: 'NX-ANKIT-20',
    commissionPercent: 20,
    referralsCount: 7,
    earningsInrMinor: 4850000,
    status: 'active',
    createdAt: '2026-12-15T10:00:00Z',
  },
];

growthAndBotRouter.get('/partners', (_req, res) => {
  res.json({ success: true, data: PARTNERS_STORE, meta: { request_id: `req-${Date.now()}`, api_version: 'v1', total: PARTNERS_STORE.length }, error: null });
});

growthAndBotRouter.post('/partners/register', (req, res) => {
  const { name, email, city } = req.body || {};
  if (!name || !email) {
    res.status(400).json({ success: false, data: null, meta: { request_id: 'req-err', api_version: 'v1' }, error: { code: 'VALIDATION_ERROR', message: 'Name and email required.' } });
    return;
  }
  const codePrefix = String(name).replace(/[^a-zA-Z]/g, '').slice(0, 5).toUpperCase() || 'PART';
  const partner: AffiliatePartner = {
    id: `aff-${Date.now()}`,
    name,
    email,
    city: city || 'India / Global',
    referralCode: `NX-${codePrefix}-${String(Date.now()).slice(-3)}`,
    commissionPercent: 15,
    referralsCount: 0,
    earningsInrMinor: 0,
    status: 'active',
    createdAt: new Date().toISOString(),
  };
  PARTNERS_STORE.unshift(partner);
  res.status(201).json({ success: true, data: partner, meta: { request_id: `req-${Date.now()}`, api_version: 'v1' }, error: null });
});

// =========================================================================
// 4. RECRUITMENT (JOBS & INTERNSHIPS) + ONLINE SCREENING TEST
// =========================================================================
const JOB_OPENINGS = [
  { id: 'job-1', title: 'Performance Marketing & Meta/Google Ads Strategist', type: 'Full-Time Job', location: 'Patna / Mumbai / Remote', stipendOrCtc: '₹6L – ₹12L CTC' },
  { id: 'job-2', title: 'Full-Stack Next.js & Node.js Engineer', type: 'Full-Time Job', location: 'Bengaluru / Remote', stipendOrCtc: '₹9L – ₹18L CTC' },
  { id: 'job-3', title: 'React Native / Expo Mobile App Developer', type: 'Full-Time Job', location: 'Remote / Hybrid', stipendOrCtc: '₹8L – ₹15L CTC' },
  { id: 'int-1', title: 'Digital Marketing, SEO & Social Media Intern', type: 'Internship (3–6 Months)', location: 'Patna / Remote', stipendOrCtc: '₹12,000 – ₹18,000 / mo + Certificate' },
  { id: 'int-2', title: 'AI Automation & Full-Stack Tech Intern', type: 'Internship (3–6 Months)', location: 'Remote / Hybrid', stipendOrCtc: '₹15,000 – ₹22,000 / mo + PPO' },
];

const SCREENING_QUESTIONS = [
  { id: 'q1', question: 'Which metric measures direct return on paid advertising spend?', options: ['CTR', 'ROAS', 'Bounce Rate', 'DNS TTL'], correctIndex: 1 },
  { id: 'q2', question: 'Under Indian GST for intra-state services (e.g. within Bihar), 18% GST splits into:', options: ['18% IGST', '9% CGST + 9% SGST', '12% CGST + 6% VAT', 'Zero Tax'], correctIndex: 1 },
  { id: 'q3', question: 'What does AEO / GEO stand for in modern 2027 digital marketing?', options: ['Answer / Generative Engine Optimization', 'Account Email Outreach', 'Ad Exchange Order', 'Automated Event Output'], correctIndex: 0 },
  { id: 'q4', question: 'Which Indian Act governs digital personal data protection & consent?', options: ['DPDP Act & Rules 2025', 'Motor Vehicles Act', 'Factories Act', 'Stamp Act'], correctIndex: 0 },
  { id: 'q5', question: 'In Nexora Global OS, how is client dashboard security enforced?', options: ['Shared passwords', '1 ID = 1 Active Session & strict Client ID isolation', 'Public links', 'No login needed'], correctIndex: 1 },
];

interface CandidateApplication {
  id: string;
  jobId: string;
  jobTitle: string;
  name: string;
  email: string;
  phone: string;
  portfolioUrl?: string;
  testScorePercent?: number;
  status: 'test_pending' | 'qualified_for_interview' | 'needs_review';
  createdAt: string;
}

const APPLICATIONS_STORE: CandidateApplication[] = [];

growthAndBotRouter.get('/careers/jobs', (_req, res) => {
  res.json({
    success: true,
    data: { jobs: JOB_OPENINGS, questions: SCREENING_QUESTIONS.map(({ id, question, options }) => ({ id, question, options })) },
    meta: { request_id: `req-${Date.now()}`, api_version: 'v1' },
    error: null,
  });
});

growthAndBotRouter.post('/careers/apply', (req, res) => {
  const { jobId, name, email, phone, portfolioUrl } = req.body || {};
  const job = JOB_OPENINGS.find((j) => j.id === jobId) || JOB_OPENINGS[0]!;
  if (!name || !email || !phone) {
    res.status(400).json({ success: false, data: null, meta: { request_id: 'req-err', api_version: 'v1' }, error: { code: 'VALIDATION_ERROR', message: 'name, email and phone are required.' } });
    return;
  }
  const app: CandidateApplication = {
    id: `app-${Date.now()}`,
    jobId: job.id,
    jobTitle: job.title,
    name,
    email,
    phone,
    portfolioUrl,
    status: 'test_pending',
    createdAt: new Date().toISOString(),
  };
  APPLICATIONS_STORE.unshift(app);
  res.status(201).json({ success: true, data: app, meta: { request_id: `req-${Date.now()}`, api_version: 'v1' }, error: null });
});

growthAndBotRouter.post('/careers/submit-test', (req, res) => {
  const { applicationId, answers } = req.body || {};
  const app = APPLICATIONS_STORE.find((a) => a.id === applicationId);
  if (!app || !Array.isArray(answers)) {
    res.status(404).json({ success: false, data: null, meta: { request_id: 'req-404', api_version: 'v1' }, error: { code: 'NOT_FOUND', message: 'Application not found.' } });
    return;
  }
  let correct = 0;
  SCREENING_QUESTIONS.forEach((q, idx) => {
    if (answers[idx] === q.correctIndex) correct++;
  });
  const score = Math.round((correct / SCREENING_QUESTIONS.length) * 100);
  app.testScorePercent = score;
  app.status = score >= 60 ? 'qualified_for_interview' : 'needs_review';
  res.json({ success: true, data: app, meta: { request_id: `req-${Date.now()}`, api_version: 'v1' }, error: null });
});

// =========================================================================
// 5. AI CONCIERGE CHATBOT + WHATSAPP BUSINESS CHATBOT API
// =========================================================================
const chatSchema = z.object({
  message: z.string().min(1),
  customerName: z.string().optional(),
  customerEmail: z.string().optional(),
  customerPhone: z.string().optional(),
  action: z.enum(['chat', 'quick_order', 'book_call']).optional(),
  planId: z.string().optional(),
});

function buildBotReply(msg: string): { reply: string; suggestedActions: string[] } {
  const q = msg.toLowerCase();
  if (q.includes('price') || q.includes('plan') || q.includes('cost') || q.includes('discount') || q.includes('offer')) {
    return {
      reply: `Nexora Global OS offers 24 Monthly & One-Time plans! Websites start at $599 one-time, Social Media at $399/mo, and Flagship AI Growth OS at $1,999/mo. Active coupons: LAUNCH20 (20% OFF), MONTH10 (10% OFF), SAVE5 (5% OFF), SAVE2 (2% OFF). All Indian invoices include transparent CGST 9% + SGST 9% (Bihar/Intra-State) or IGST 18%.`,
      suggestedActions: ['Order a Plan Directly', 'Book Strategy Call', 'Apply 20% Coupon LAUNCH20'],
    };
  }
  if (q.includes('job') || q.includes('intern') || q.includes('career') || q.includes('hire') || q.includes('recruitment')) {
    return {
      reply: `We are hiring for Full-Time Jobs (Performance Ads, Next.js, React Native) and Paid Internships (Digital Marketing & AI Automation) across Patna, Mumbai, Bengaluru & Remote! Apply on /careers and complete the 5-question online screening test for instant qualification.`,
      suggestedActions: ['Go to Careers & Test', 'Book Strategy Call'],
    };
  }
  if (q.includes('affiliate') || q.includes('partner') || q.includes('refer')) {
    return {
      reply: `Join the Nexora Affiliate Partner Program on /partners to earn 15%–20% commission on every client referral! You get an instant Referral Code (NX-...) and live payout tracking.`,
      suggestedActions: ['Join Affiliate Program'],
    };
  }
  if (q.includes('certificate') || q.includes('salary') || q.includes('offer') || q.includes('id card') || q.includes('gst')) {
    return {
      reply: `Our Document Studio (/documents) auto-generates Nexora-branded Offer Letters, Monthly Salary Slips (EPF 12%, Prof. Tax, TDS Sec 192), GST Payment Receipts (SAC 998314), Employee ID Cards, and Completion Certificates with cryptographic verification.`,
      suggestedActions: ['Open Document Studio'],
    };
  }
  return {
    reply: `Welcome to Nexora Global OS (Launching Jan 1, 2027)! I can answer any question, apply 2%–20% discount coupons, book a consultation call, or place a plan order right here without you leaving this chat.`,
    suggestedActions: ['Order a Plan Directly', 'Book Strategy Call', 'Ask About Pricing & GST'],
  };
}

growthAndBotRouter.post('/chatbot/message', (req, res) => {
  const parsed = chatSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, data: null, meta: { request_id: 'req-err', api_version: 'v1' }, error: { code: 'VALIDATION_ERROR', message: 'Message is required.' } });
    return;
  }

  const { message, action, customerName, customerEmail, customerPhone, planId } = parsed.data;

  if ((action === 'quick_order' || action === 'book_call') && customerName && customerEmail) {
    const plan = PRICING_PLANS.find((p) => p.id === planId) || PRICING_PLANS[0]!;
    const leadId = `lead-bot-${Date.now()}`;
    db.leads.unshift({
      id: leadId,
      tenantId: 'tenant-agency-1',
      source: 'website',
      name: customerName,
      email: customerEmail,
      company: customerPhone ? `Phone: ${customerPhone}` : 'AI Concierge Direct',
      country: 'IN',
      timezone: 'Asia/Kolkata',
      serviceInterest: action === 'quick_order' ? `Direct Chat Order: ${plan.name}` : `Direct Chat Call Booking: ${message}`,
      budgetCurrency: 'INR',
      estimatedBudgetMinor: plan.priceUsdMinor * 84,
      stage: 'qualified',
      aiQualificationScore: 92,
      aiSummary: `Captured & booked directly via Nexora AI Concierge Chatbot.`,
      consentMarketing: true,
      createdAt: new Date().toISOString(),
    });
    recordAudit('tenant-agency-1', 'ai-concierge', customerEmail, `chatbot.${action}`, 'lead', leadId);

    res.status(201).json({
      success: true,
      data: {
        reply: `Confirmed! Your ${action === 'quick_order' ? `order for ${plan.name}` : 'strategy call booking'} has been logged (Ref: ${leadId}). Our team & AI Autopilot have queued your welcome packet and GST quote!`,
        leadId,
        suggestedActions: ['View Pricing Plans', 'Go to Login'],
      },
      meta: { request_id: `req-${Date.now()}`, api_version: 'v1' },
      error: null,
    });
    return;
  }

  const bot = buildBotReply(message);
  res.json({
    success: true,
    data: bot,
    meta: { request_id: `req-${Date.now()}`, api_version: 'v1' },
    error: null,
  });
});

// WhatsApp Business Cloud API Webhook (Verification + Automated Reply)
growthAndBotRouter.get('/whatsapp/webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];
  const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN || 'nexora_whatsapp_2027';

  if (mode === 'subscribe' && token === verifyToken) {
    res.status(200).send(String(challenge || 'OK'));
    return;
  }
  res.status(403).json({ success: false, error: { code: 'WEBHOOK_VERIFY_FAILED', message: 'Invalid WhatsApp verify token.' } });
});

growthAndBotRouter.post('/whatsapp/webhook', (req, res) => {
  const incomingText =
    req.body?.entry?.[0]?.changes?.[0]?.value?.messages?.[0]?.text?.body ||
    req.body?.message ||
    'Hello Nexora';
  const fromPhone =
    req.body?.entry?.[0]?.changes?.[0]?.value?.messages?.[0]?.from ||
    req.body?.from ||
    'whatsapp-user';

  const bot = buildBotReply(String(incomingText));
  recordAudit('tenant-agency-1', 'whatsapp-bot', String(fromPhone), 'whatsapp.message.replied', 'whatsapp', String(fromPhone));

  res.json({
    success: true,
    data: {
      provider: 'WhatsApp Business Cloud API',
      configuredLive: Boolean(process.env.WHATSAPP_ACCESS_TOKEN),
      to: fromPhone,
      replyText: bot.reply,
    },
    meta: { request_id: `req-${Date.now()}`, api_version: 'v1' },
    error: null,
  });
});

// =========================================================================
// 6. AUTONOMOUS 24/7 DAILY SEO, AIO, GEO & SOCIAL MEDIA ENGINE
// =========================================================================
growthAndBotRouter.get('/growth/autonomous/status', (_req, res) => {
  res.json({
    success: true,
    data: getAutonomousGrowthStatus(),
    meta: { request_id: `req-${Date.now()}`, api_version: 'v1' },
    error: null,
  });
});

growthAndBotRouter.post('/growth/autonomous/run', requireAuth, requireAnyPermission(['agents:run', '*']), (req: AuthenticatedRequest, res) => {
  const cycle = runAutonomousGrowthCycle('manual');
  res.status(201).json({
    success: true,
    data: cycle,
    meta: { request_id: req.requestId || `req-${Date.now()}`, api_version: 'v1' },
    error: null,
  });
});

// =========================================================================
// 7. GENERATIVE ENGINE OPTIMIZATION (GEO) WORKFLOW & CITATION ENGINE
// =========================================================================
growthAndBotRouter.get('/geo/status', (_req, res) => {
  res.json({
    success: true,
    data: getGeoDashboardStatus(),
    meta: { request_id: `req-${Date.now()}`, api_version: 'v1' },
    error: null,
  });
});

growthAndBotRouter.post('/geo/audit', (req, res) => {
  const domain = typeof req.body?.domain === 'string' ? req.body.domain : 'nexora-global-os';
  const result = runGeoAudit(domain);
  res.status(201).json({
    success: true,
    data: result,
    meta: { request_id: `req-${Date.now()}`, api_version: 'v1' },
    error: null,
  });
});

growthAndBotRouter.post('/geo/generate-pack', (req, res) => {
  const topic = typeof req.body?.topic === 'string' ? req.body.topic : 'AI Digital Marketing & Software';
  const region = typeof req.body?.region === 'string' ? req.body.region : 'Global & India';
  const pack = generateGeoContentPack(topic, region);
  res.status(201).json({
    success: true,
    data: pack,
    meta: { request_id: `req-${Date.now()}`, api_version: 'v1' },
    error: null,
  });
});

// =========================================================================
// 8. 2027 4-STAGE MARKETING FUNNEL ENGINE (AWARENESS -> RETENTION)
// =========================================================================
growthAndBotRouter.get('/funnel/2027', (_req, res) => {
  res.json({
    success: true,
    data: getFunnel2027State(),
    meta: { request_id: `req-${Date.now()}`, api_version: 'v1' },
    error: null,
  });
});

growthAndBotRouter.post('/funnel/subscribe', (req, res) => {
  const { name, email, leadMagnet } = req.body || {};
  if (!name || !email) {
    res.status(400).json({ success: false, data: null, meta: { request_id: 'req-err', api_version: 'v1' }, error: { code: 'VALIDATION_ERROR', message: 'name and email are required.' } });
    return;
  }
  const sub = subscribeFunnelLeadMagnet(String(name), String(email), String(leadMagnet || '2027 AI Growth & GEO Guide'));
  res.status(201).json({ success: true, data: sub, meta: { request_id: `req-${Date.now()}`, api_version: 'v1' }, error: null });
});

growthAndBotRouter.post('/funnel/signal', (req, res) => {
  const platform = req.body?.platform === 'Meta Advantage+ CAPI' ? 'Meta Advantage+ CAPI' : 'Google AI Max';
  const signalType = req.body?.signalType === 'qualified_lead' ? 'qualified_lead' : 'purchase_value';
  const valueFormatted = String(req.body?.valueFormatted || '₹89,999 (Verified Sale)');
  const sig = sendAiAdSignal(platform, signalType, valueFormatted);
  res.status(201).json({ success: true, data: sig, meta: { request_id: `req-${Date.now()}`, api_version: 'v1' }, error: null });
});

growthAndBotRouter.post('/funnel/retention/trigger', (req, res) => {
  const type =
    req.body?.type === 'Email Follow-Up' || req.body?.type === 'VIP Support Check-In'
      ? req.body.type
      : 'Loyalty Offer (15% OFF)';
  const camp = triggerRetentionCampaign(type);
  res.status(201).json({ success: true, data: camp, meta: { request_id: `req-${Date.now()}`, api_version: 'v1' }, error: null });
});

// =========================================================================
// 9. MASTER PRD GOVERNANCE: COMPLIANCE REGISTER & MAKER-CHECKER PAYROLL
// =========================================================================
growthAndBotRouter.get('/prd/compliance', (_req, res) => {
  res.json({ success: true, data: getComplianceRegister(), meta: { request_id: `req-${Date.now()}`, api_version: 'v1' }, error: null });
});

growthAndBotRouter.post('/prd/compliance/:id/acknowledge', requireAuth, (req: AuthenticatedRequest, res) => {
  const obl = acknowledgeComplianceObligation(String(req.params.id), req.user!.id, req.user!.name);
  if (!obl) {
    res.status(404).json({ success: false, data: null, meta: { request_id: 'req-404', api_version: 'v1' }, error: { code: 'NOT_FOUND', message: 'Obligation not found.' } });
    return;
  }
  res.json({ success: true, data: obl, meta: { request_id: `req-${Date.now()}`, api_version: 'v1' }, error: null });
});

growthAndBotRouter.get('/prd/payroll', requireAuth, requireAnyPermission(['*', 'branches:read', 'tasks:read']), (_req, res) => {
  res.json({ success: true, data: getPayrollAndCommissions(), meta: { request_id: `req-${Date.now()}`, api_version: 'v1' }, error: null });
});

growthAndBotRouter.post('/prd/payroll/:id/advance', requireAuth, requireAnyPermission(['*']), (req: AuthenticatedRequest, res) => {
  const action = req.body?.action === 'pay_lock' ? 'pay_lock' : 'approve';
  const result = advancePayrollBatch(String(req.params.id), action, req.user!.id, req.user!.name);
  if (!result.ok) {
    res.status(409).json({ success: false, data: null, meta: { request_id: 'req-gate', api_version: 'v1' }, error: { code: result.code, message: result.message } });
    return;
  }
  res.json({ success: true, data: result.batch, meta: { request_id: `req-${Date.now()}`, api_version: 'v1' }, error: null });
});

growthAndBotRouter.post('/prd/commissions/calculate', requireAuth, requireAnyPermission(['*', 'branches:read']), (req: AuthenticatedRequest, res) => {
  const { earnerName, planName, collectedFeeInrMinor, refundOrPassThroughMinor, ratePercent } = req.body || {};
  const rec = calculateAndLogCommission(
    String(earnerName || 'Sales Executive'),
    String(planName || 'New Client Net Collected Plan'),
    Number(collectedFeeInrMinor || 10000000),
    Number(refundOrPassThroughMinor || 0),
    Number(ratePercent || 5),
    req.user!.id,
    req.user!.name
  );
  res.status(201).json({ success: true, data: rec, meta: { request_id: `req-${Date.now()}`, api_version: 'v1' }, error: null });
});

// =========================================================================
// 10. FOUNDER & CORPORATE LEADERSHIP CMS
// =========================================================================
growthAndBotRouter.get('/leadership/founder', (_req, res) => {
  res.json({
    success: true,
    data: getFounderAndLeadership(),
    meta: { request_id: `req-${Date.now()}`, api_version: 'v1' },
    error: null,
  });
});

growthAndBotRouter.patch('/leadership/founder', requireAuth, requireAnyPermission(['*']), (req: AuthenticatedRequest, res) => {
  const updated = updateFounderProfile(req.body || {}, req.user!.id, req.user!.name);
  res.json({
    success: true,
    data: updated,
    meta: { request_id: `req-${Date.now()}`, api_version: 'v1' },
    error: null,
  });
});

growthAndBotRouter.patch('/leadership/roles/:id', requireAuth, requireAnyPermission(['*']), (req: AuthenticatedRequest, res) => {
  const role = updateLeadershipRole(
    String(req.params.id),
    typeof req.body?.occupantName === 'string' ? req.body.occupantName : null,
    req.user!.id,
    req.user!.name
  );
  if (!role) {
    res.status(404).json({ success: false, data: null, meta: { request_id: 'req-404', api_version: 'v1' }, error: { code: 'NOT_FOUND', message: 'Leadership role not found.' } });
    return;
  }
  res.json({ success: true, data: role, meta: { request_id: `req-${Date.now()}`, api_version: 'v1' }, error: null });
});
