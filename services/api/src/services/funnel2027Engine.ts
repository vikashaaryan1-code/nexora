import { db, recordAudit } from '../data/seedStore.js';

export interface Funnel2027State {
  stages: Array<{
    stageNumber: 1 | 2 | 3 | 4;
    name: string;
    inFunnelCount: number;
    conversionNote: string;
    keyInsight: string;
    activeAutomations: string[];
  }>;
  metrics: {
    awarenessReach: number;
    aiAnswerCitations: number;
    microInfluencersActive: number;
    emailListCount: number;
    retargetingPoolSize: number;
    firstVisitBuyRatePercent: number;
    landingConversionRatePercent: number;
    customersConverted: number;
    repeatSalesCount: number;
    retentionProfitLiftRange: string;
  };
  emailSubscribers: Array<{
    id: string;
    name: string;
    email: string;
    leadMagnet: string;
    subscribedAt: string;
  }>;
  adSignalsSent: Array<{
    id: string;
    platform: 'Google AI Max' | 'Meta Advantage+ CAPI';
    signalType: 'qualified_lead' | 'purchase_value';
    valueFormatted: string;
    sentAt: string;
  }>;
  retentionCampaigns: Array<{
    id: string;
    type: 'Email Follow-Up' | 'Loyalty Offer (15% OFF)' | 'VIP Support Check-In';
    audienceCount: number;
    status: 'active' | 'sent';
    triggeredAt: string;
  }>;
}

const state: Funnel2027State = {
  stages: [
    {
      stageNumber: 1,
      name: 'Awareness',
      inFunnelCount: 1000,
      conversionNote: '58% fewer clicks on traditional SERP -> Cite in AI Answers + Micro-Influencers',
      keyInsight: 'Blog, Video, SEO/GEO, Google/Meta AI Ads + Small Engaged Creators',
      activeAutomations: ['AG-015 AI Answer Citation', 'AG-021 Reels & Micro-Influencer Seeding'],
    },
    {
      stageNumber: 2,
      name: 'Consideration',
      inFunnelCount: 600,
      conversionNote: 'Only 2–3% buy on first visit -> Capture Email List + Retargeting Ads',
      keyInsight: 'Lead Magnets (2027 Guide, Case Studies, Free Audit) + First-Party Email Asset',
      activeAutomations: ['Lead Magnet Auto-Delivery', 'Retargeting Pixel Audience Sync'],
    },
    {
      stageNumber: 3,
      name: 'Conversion',
      inFunnelCount: 242,
      conversionNote: '6.6% median landing page conversion -> Feed GOOD Lead & ₹/$ Value data to AI Ads',
      keyInsight: 'Google AI Max & Meta Automate handle bidding; we feed high-quality CAPI signals',
      activeAutomations: ['Google AI Max Conversion Signal', 'Meta CAPI Purchase Value Sync'],
    },
    {
      stageNumber: 4,
      name: 'Retention',
      inFunnelCount: 31,
      conversionNote: '+5% Customer Retention = 25–95% More Profit (Bain & Co.)',
      keyInsight: 'Returning customer is far cheaper than new acquisition -> Email + Loyalty + Support',
      activeAutomations: ['Post-Sale Email Follow-Up', 'Loyalty Coupon (LOYAL15)', '24/7 SLA Support'],
    },
  ],
  metrics: {
    awarenessReach: 1000,
    aiAnswerCitations: 5570,
    microInfluencersActive: 14,
    emailListCount: 242,
    retargetingPoolSize: 588,
    firstVisitBuyRatePercent: 2.5,
    landingConversionRatePercent: 6.6,
    customersConverted: 31,
    repeatSalesCount: 40,
    retentionProfitLiftRange: '25%–95%',
  },
  emailSubscribers: [
    {
      id: 'sub-101',
      name: 'Marcus Sterling',
      email: 'm.sterling@sterlingmed.co.uk',
      leadMagnet: '2027 AI Growth & GEO Playbook PDF',
      subscribedAt: '2026-12-28T10:15:00Z',
    },
  ],
  adSignalsSent: [
    {
      id: 'sig-201',
      platform: 'Google AI Max',
      signalType: 'purchase_value',
      valueFormatted: '₹89,999 (Qualified Enterprise)',
      sentAt: '2026-12-29T04:00:00Z',
    },
    {
      id: 'sig-202',
      platform: 'Meta Advantage+ CAPI',
      signalType: 'qualified_lead',
      valueFormatted: '$1,999/mo (Score: 95/100)',
      sentAt: '2026-12-29T04:15:00Z',
    },
  ],
  retentionCampaigns: [
    {
      id: 'ret-301',
      type: 'Loyalty Offer (15% OFF)',
      audienceCount: 31,
      status: 'active',
      triggeredAt: '2026-12-28T12:00:00Z',
    },
  ],
};

export function getFunnel2027State(): Funnel2027State {
  return state;
}

export function subscribeFunnelLeadMagnet(name: string, email: string, leadMagnet: string) {
  const sub = {
    id: `sub-${Date.now()}`,
    name,
    email,
    leadMagnet: leadMagnet || '2027 Digital Marketing Funnel & GEO Guide',
    subscribedAt: new Date().toISOString(),
  };
  state.emailSubscribers.unshift(sub);
  state.metrics.emailListCount += 1;
  state.metrics.retargetingPoolSize += 1;
  if (state.stages[1]) state.stages[1].inFunnelCount += 1;

  db.leads.unshift({
    id: `lead-mag-${Date.now()}`,
    tenantId: 'tenant-agency-1',
    source: 'free_audit',
    name,
    email,
    company: 'Lead Magnet Subscriber',
    country: 'IN',
    timezone: 'Asia/Kolkata',
    serviceInterest: sub.leadMagnet,
    budgetCurrency: 'INR',
    estimatedBudgetMinor: 8999900,
    stage: 'contacted',
    aiQualificationScore: 78,
    aiSummary: `Stage 2 Consideration Lead Magnet captured (${sub.leadMagnet}) + synced to Retargeting Pool.`,
    consentMarketing: true,
    createdAt: sub.subscribedAt,
  });

  recordAudit('tenant-agency-1', 'funnel-stage-2', email, 'funnel.lead_magnet.captured', 'subscriber', sub.id);
  return sub;
}

export function sendAiAdSignal(
  platform: 'Google AI Max' | 'Meta Advantage+ CAPI',
  signalType: 'qualified_lead' | 'purchase_value',
  valueFormatted: string
) {
  const sig = {
    id: `sig-${Date.now()}`,
    platform,
    signalType,
    valueFormatted,
    sentAt: new Date().toISOString(),
  };
  state.adSignalsSent.unshift(sig);
  if (signalType === 'purchase_value') {
    state.metrics.customersConverted += 1;
    if (state.stages[3]) state.stages[3].inFunnelCount += 1;
  }
  recordAudit('tenant-agency-1', 'funnel-stage-3', platform, 'funnel.ai_ad_signal.sent', 'ad_signal', sig.id);
  return sig;
}

export function triggerRetentionCampaign(
  type: 'Email Follow-Up' | 'Loyalty Offer (15% OFF)' | 'VIP Support Check-In'
) {
  const campaign = {
    id: `ret-${Date.now()}`,
    type,
    audienceCount: state.metrics.customersConverted,
    status: 'sent' as const,
    triggeredAt: new Date().toISOString(),
  };
  state.retentionCampaigns.unshift(campaign);
  state.metrics.repeatSalesCount += 2;
  recordAudit('tenant-agency-1', 'funnel-stage-4', 'AG-043', 'funnel.retention.triggered', 'retention', campaign.id);
  return campaign;
}
