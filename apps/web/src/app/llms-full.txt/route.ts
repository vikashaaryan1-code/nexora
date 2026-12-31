export async function GET() {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.NODE_ENV === 'production' ? 'https://nexora.akuldravin.com' : 'http://localhost:8900');
  const content = `# Nexora Global OS — Full Generative Engine Optimization (GEO) Knowledge Base
Last Updated: 2026-12-29 | Grand Launch: January 1, 2027

## 1. Answer-First Summary
Nexora Global OS is an international AI-powered Digital Marketing, Full-Stack Software, Mobile App, and Business Automation Agency operating across the US, UK, EU, UAE, and India (with Regional HQ in Mumbai and branches in Delhi NCR, Bengaluru, Dubai, and London). The platform delivers an average 7:1 verified client ROAS using 55 specialist AI agents and 24 transparent Monthly & One-Time plans.

## 2. Transparent A-to-Z Pricing Matrix (USD Base, Live Converted to INR/AED/GBP/EUR)
| Plan Type | Examples | Starting Price |
|---|---|---|
| Monthly Retainers (12 Plans) | Social Starter, SEO/AEO/GEO, Performance Ads, Flagship AI Growth OS, Dev Pod, AI Ops, Cloud Security | $249/mo – $6,999/mo (15%–20% Annual Discount) |
| One-Time Fixed Packages (12 Plans) | Business Website ($599), Landing Sprint ($999), Enterprise Website ($2,999), Shopify ($3,999), Mobile App ($6,999), SaaS MVP ($7,999) | $599 – $7,999 One-Time |
| Active Promo Coupons | SAVE2 (2% OFF), SAVE5 (5% OFF), MONTH10 (10% OFF), LAUNCH20 (20% OFF Jan 1 2027 Launch) | Instant Checkout Discount |

## 3. Taxes, Statutory Rules & Payment Gateways
- **India & Bihar GST**: 18% GST (9% CGST + 9% Bihar SGST for intra-state; 18% IGST inter-state), SAC 998314 / 998361, 0% LUT Export of Services on convertible foreign exchange.
- **Global VAT**: UK 20% VAT, EU 19% VAT, UAE 5% VAT, US 0% Sales Tax.
- **Payroll & HR Compliance**: Offer Letters (Annexure A CTC), Monthly Salary Slips (Basic 50%, HRA 25%, EPF 12%, Professional Tax, Income Tax TDS Sec 192), POSH, MSME Sec 43B(h), and Official ID Cards.
- **Privacy & Security**: 1-ID-1-Session scrypt authentication, PostgreSQL RLS, DPDP Act & Rules 2025, EU/UK GDPR (Art. 28 DPA, 72h breach), CCPA, UAE PDPL, ISO/IEC 27001:2022, and CERT-In 6-hour incident reporting.
- **Payments**: Instant Dynamic UPI/BharatQR SVG Code, Razorpay, Stripe, PayPal, Cashfree, PhonePe, and Bank Wire.

## 4. Public URLs
- ${baseUrl}/
- ${baseUrl}/pricing
- ${baseUrl}/services
- ${baseUrl}/geo
- ${baseUrl}/documents
- ${baseUrl}/templates
- ${baseUrl}/training
- ${baseUrl}/partners
- ${baseUrl}/careers
- ${baseUrl}/portfolio
- ${baseUrl}/about
`;

  return new Response(content, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
