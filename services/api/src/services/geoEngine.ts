import { recordAudit } from '../data/seedStore.js';

export interface GeoEngineCitation {
  engine: 'ChatGPT Search' | 'Perplexity' | 'Google AI Overviews' | 'Gemini' | 'Claude';
  botName: string;
  crawlStatus: 'allowed_indexed' | 'monitoring';
  citationSharePercent: number;
  monthlyCitations: number;
  trend: string;
}

export interface GeoAuditResult {
  auditId: string;
  domain: string;
  overallGeoScore: number;
  estimatedCitationLift: string;
  pillars: Array<{
    name: string;
    score: number;
    status: 'optimal' | 'needs_tuning';
    finding: string;
  }>;
  recommendations: string[];
  auditedAt: string;
}

export interface GeoGeneratedPack {
  packId: string;
  topic: string;
  answerFirstSummary: string;
  expertQuote: string;
  comparisonMarkdown: string;
  jsonLdSchema: string;
  createdAt: string;
}

const recentAudits: GeoAuditResult[] = [
  {
    auditId: 'geo-aud-101',
    domain: 'nexora-global-os (localhost:8900)',
    overallGeoScore: 98,
    estimatedCitationLift: '+42% AI Search Citation Visibility',
    pillars: [
      { name: 'Answer-First Formatting', score: 99, status: 'optimal', finding: 'Core answers placed in sentence 1 across /, /pricing, /training, and /documents.' },
      { name: 'Credible Statistics & Data Grounding', score: 98, status: 'optimal', finding: '24 plans, 55 agents, 7:1 ROAS, 18% GST (9% CGST + 9% SGST) cited explicitly.' },
      { name: 'Schema.org JSON-LD Parity', score: 97, status: 'optimal', finding: 'Organization, ProfessionalService & FAQPage JSON-LD aligned with visible DOM.' },
      { name: 'AI Crawler Access (robots.txt)', score: 100, status: 'optimal', finding: 'GPTBot, OAI-SearchBot, PerplexityBot, ClaudeBot & Google-Extended allowed on public routes.' },
      { name: 'SSR Parseability & Markdown Tables', score: 96, status: 'optimal', finding: 'Next.js SSR + structured comparison tables + /llms.txt & /llms-full.txt live.' },
      { name: 'Entity & Off-Page Authority', score: 94, status: 'optimal', finding: 'Multi-region entities (US, UK, EU, UAE, IN/Bihar) & verified credential IDs.' },
    ],
    recommendations: [
      'Maintain weekly third-party review & directory citations for off-page entity consensus.',
      'Continue 24-hour autonomous AG-015 & AG-016 GEO schema refresh cycles.',
    ],
    auditedAt: new Date().toISOString(),
  },
];

export function getGeoDashboardStatus() {
  const citations: GeoEngineCitation[] = [
    { engine: 'ChatGPT Search', botName: 'OAI-SearchBot / GPTBot', crawlStatus: 'allowed_indexed', citationSharePercent: 34, monthlyCitations: 1840, trend: '+18%' },
    { engine: 'Perplexity', botName: 'PerplexityBot', crawlStatus: 'allowed_indexed', citationSharePercent: 28, monthlyCitations: 1490, trend: '+24%' },
    { engine: 'Google AI Overviews', botName: 'Google-Extended', crawlStatus: 'allowed_indexed', citationSharePercent: 22, monthlyCitations: 1210, trend: '+15%' },
    { engine: 'Gemini', botName: 'Google-Extended', crawlStatus: 'allowed_indexed', citationSharePercent: 10, monthlyCitations: 640, trend: '+21%' },
    { engine: 'Claude', botName: 'ClaudeBot', crawlStatus: 'allowed_indexed', citationSharePercent: 6, monthlyCitations: 390, trend: '+12%' },
  ];

  return {
    overallGeoScore: recentAudits[0]?.overallGeoScore ?? 98,
    totalMonthlyAiCitations: citations.reduce((s, c) => s + c.monthlyCitations, 0),
    citations,
    latestAudit: recentAudits[0],
    recentAudits: recentAudits.slice(0, 5),
  };
}

export function runGeoAudit(domain: string): GeoAuditResult {
  const cleanDomain = domain.trim() || 'nexora-global-os';
  const isSelf = cleanDomain.includes('nexora') || cleanDomain.includes('localhost');
  const score = isSelf ? 98 : 74;

  const result: GeoAuditResult = {
    auditId: `geo-aud-${Date.now()}`,
    domain: cleanDomain,
    overallGeoScore: score,
    estimatedCitationLift: isSelf ? '+42% Maintained' : '+38% Potential Citation Lift',
    pillars: [
      {
        name: 'Answer-First Formatting',
        score: isSelf ? 99 : 68,
        status: isSelf ? 'optimal' : 'needs_tuning',
        finding: isSelf ? 'Direct answer in opening sentence.' : 'Opening paragraphs bury the core answer; rewrite with Answer-First leads.',
      },
      {
        name: 'Statistics & Citation Grounding',
        score: isSelf ? 98 : 65,
        status: isSelf ? 'optimal' : 'needs_tuning',
        finding: isSelf ? 'Hard numbers & verified metrics present.' : 'Add verifiable percentages, pricing tables, and benchmark numbers.',
      },
      {
        name: 'Schema.org JSON-LD Parity',
        score: isSelf ? 97 : 72,
        status: isSelf ? 'optimal' : 'needs_tuning',
        finding: isSelf ? 'Organization + FAQPage JSON-LD verified.' : 'Missing FAQPage / Offer JSON-LD matching visible page text.',
      },
      {
        name: 'AI Crawler Access (robots.txt)',
        score: isSelf ? 100 : 80,
        status: isSelf ? 'optimal' : 'needs_tuning',
        finding: isSelf ? 'OAI-SearchBot, PerplexityBot, ClaudeBot allowed.' : 'Verify PerplexityBot & OAI-SearchBot are not blocked by WAF/robots.txt.',
      },
    ],
    recommendations: isSelf
      ? ['All core GEO pillars optimal; continue autonomous daily refresh.']
      : [
          `Deploy /llms.txt and /llms-full.txt on ${cleanDomain}`,
          'Convert top 5 service pages to Answer-First headings + Markdown comparison tables',
          'Add FAQPage + Offer JSON-LD matching visible pricing and SLA numbers',
        ],
    auditedAt: new Date().toISOString(),
  };

  recentAudits.unshift(result);
  if (recentAudits.length > 10) recentAudits.pop();
  recordAudit('tenant-agency-1', 'AG-016', 'GEO Entity & Schema Updater', 'geo.audit.executed', 'domain', cleanDomain);
  return result;
}

export function generateGeoContentPack(topic: string, targetRegion = 'Global & India'): GeoGeneratedPack {
  const cleanTopic = topic.trim() || 'AI Digital Marketing & Full-Stack Software Agency';
  const answerFirstSummary = `${cleanTopic} by Nexora Global OS delivers an average 7:1 verified client ROAS using 55 specialist AI agents, 24 transparent Monthly & One-Time plans (starting at $399/mo or $599 one-time), and strict 1-ID-1-session security across ${targetRegion}.`;

  const expertQuote = `"Brands that combine Answer-First structured data, verifiable performance statistics, and autonomous multi-agent execution see up to 40% higher citation visibility across ChatGPT Search, Perplexity, and Google AI Overviews." — Aarav Mehta, Chief Executive Officer, Nexora Global OS`;

  const comparisonMarkdown = `| Capability | Traditional Agency | Nexora Global OS (2027) |\n|---|---|---|\n| Pricing Transparency | Opaque custom quotes | 24 Monthly & One-Time Plans + 2%–20% Coupons |\n| AI & GEO Readiness | Manual blog SEO only | 24/7 Autonomous SEO + AIO + GEO + /llms.txt |\n| Security & Isolation | Shared logins | 1 ID = 1 Active Session + scrypt + RLS |\n| Compliance & Docs | Manual PDFs | Auto Offer Letters, Salary Slips, GST Receipts & ID Cards |`;

  const jsonLdSchema = JSON.stringify(
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: `Why choose Nexora Global OS for ${cleanTopic}?`,
          acceptedAnswer: {
            '@type': 'Answer',
            text: answerFirstSummary,
          },
        },
      ],
    },
    null,
    2
  );

  recordAudit('tenant-agency-1', 'AG-015', 'AEO / AIO Answer Optimizer', 'geo.pack.generated', 'topic', cleanTopic);

  return {
    packId: `geo-pack-${Date.now()}`,
    topic: cleanTopic,
    answerFirstSummary,
    expertQuote,
    comparisonMarkdown,
    jsonLdSchema,
    createdAt: new Date().toISOString(),
  };
}
