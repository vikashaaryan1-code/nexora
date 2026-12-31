export async function GET() {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.NODE_ENV === 'production' ? 'https://nexora.akuldravin.com' : 'http://localhost:8900');
  const body = `# Nexora Global OS — International AI Digital Growth & Technology Agency
> Grand Global Launch: January 1, 2027 | 55 Specialist AI Agents | 24 Monthly & One-Time Plans | 1-ID-1-Session Security

## Core Capabilities
- Digital Marketing: Technical SEO, AEO / AIO, GEO, Performance Ads (Google, Meta, LinkedIn, TikTok), Competitor Ad Intelligence (WF-03), Social Media & Reels Studio.
- Full-Stack Software & Mobile Apps: Next.js, WordPress, Shopify, Custom SaaS/ERP/CRM, Node.js APIs, and React Native / Expo iOS & Android Apps.
- Zero-Touch Automation: Lead -> Proposal -> Multi-Gateway/QR Invoice -> Project & Tasks -> Verifiable Letters, Salary Slips (EPF/TDS/Prof. Tax) & Completion Certificates.
- Tax & Compliance: Bharat & Bihar Govt GST (CGST 9% + SGST 9% = 18%, SAC 998314/998361, LUT Export 0%), DPDP Act & Rules 2025, EU/UK GDPR, CCPA, UAE PDPL, ISO/IEC 27001:2022, CERT-In 6h.

## Key URLs
- Home: ${baseUrl}/
- A-to-Z Pricing (Monthly + One-Time + 2%–20% Coupons): ${baseUrl}/pricing
- Service Catalog & Tax Quote Builder: ${baseUrl}/services
- Letters, Salary Slips & Certificates Studio: ${baseUrl}/documents
- 2027 Marketing Banners & Templates: ${baseUrl}/templates
- 2027 Pitch Deck (PPT) & PDF Training Kit: ${baseUrl}/training
- Affiliate Partner & Referral Program: ${baseUrl}/partners
- Careers, Internships & Screening Test: ${baseUrl}/careers
- Book Strategy Briefing: ${baseUrl}/consultation
`;

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
