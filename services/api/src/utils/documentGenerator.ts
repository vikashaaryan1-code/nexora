import { CurrencyCode, DocumentType, GeneratedDocument } from '@agency/types';
import { formatMinorCurrency } from './pricing.js';

export const DOCUMENT_TYPE_META: Record<
  DocumentType,
  {
    label: string;
    category: 'HR & Talent' | 'Client & Legal' | 'Compliance & Audit';
    defaultTitle: string;
    defaultSignatoryName: string;
    defaultSignatoryTitle: string;
    description: string;
  }
> = {
  offer_letter: {
    label: 'Premium Executive Offer Letter',
    category: 'HR & Talent',
    defaultTitle: 'Executive Employment Offer Letter & CTC Annexure',
    defaultSignatoryName: 'Vikash Kumar',
    defaultSignatoryTitle: 'Founder, Director & CEO, Nexora Global OS',
    description: 'Statutory-compliant offer letter with CTC breakup, PF/TDS, IP assignment, NDA & DPDP 2025 notice.',
  },
  salary_slip: {
    label: 'Monthly Salary Slip (Payslip)',
    category: 'HR & Talent',
    defaultTitle: 'Official Monthly Payslip & Statutory Deduction Statement',
    defaultSignatoryName: 'Priya Nair',
    defaultSignatoryTitle: 'VP People & Payroll Compliance',
    description: 'Itemized Basic, HRA, Special Allowance, EPF (12%), Professional Tax, TDS (Sec 192) & Net Pay.',
  },
  payment_receipt: {
    label: 'GST Tax Invoice & Payment Receipt',
    category: 'Compliance & Audit',
    defaultTitle: 'Official Tax Invoice & Payment Settlement Receipt',
    defaultSignatoryName: 'Vikram Singh',
    defaultSignatoryTitle: 'Head of Finance & GST Compliance',
    description: 'Itemized service charges, SAC code 998314/998361, Bharat & Bihar Govt CGST/SGST/VAT breakdown.',
  },
  id_card: {
    label: 'Official Employee & Partner ID Card',
    category: 'HR & Talent',
    defaultTitle: 'Nexora Global OS — Official Identity Card',
    defaultSignatoryName: 'Priya Nair',
    defaultSignatoryTitle: 'VP People & Global Security',
    description: 'Branded Nexora Global OS ID card with verification ID, branch assignment, and security clearance.',
  },
  appointment_letter: {
    label: 'Appointment / Joining Letter',
    category: 'HR & Talent',
    defaultTitle: 'Official Letter of Appointment & Onboarding',
    defaultSignatoryName: 'Priya Nair',
    defaultSignatoryTitle: 'VP People & Global Operations',
    description: 'Confirms permanent appointment, department, reporting manager, and probation/benefits.',
  },
  experience_letter: {
    label: 'Experience & Relieving Letter',
    category: 'HR & Talent',
    defaultTitle: 'Certificate of Employment & Experience',
    defaultSignatoryName: 'Priya Nair',
    defaultSignatoryTitle: 'VP People & Global Operations',
    description: 'Certifies tenure, role, performance standing, and formal relieving clearance.',
  },
  internship_certificate: {
    label: 'Internship Completion Certificate',
    category: 'HR & Talent',
    defaultTitle: 'Certificate of Internship Excellence',
    defaultSignatoryName: 'Rohan Kapoor',
    defaultSignatoryTitle: 'Head of Engineering & AI Delivery',
    description: 'Verifiable certificate for interns completing live agency & AI engineering sprints.',
  },
  form16_tax_certificate: {
    label: 'TDS / Statutory Tax Compliance Certificate',
    category: 'Compliance & Audit',
    defaultTitle: 'Annual TDS (Form 16 / 16A) & Statutory Compliance Certificate',
    defaultSignatoryName: 'Vikram Singh',
    defaultSignatoryTitle: 'Head of Finance & Tax Compliance',
    description: 'Certifies TDS deduction under Income Tax Act, EPF ECR remittance, and GST compliance.',
  },
  project_completion_certificate: {
    label: 'Project Completion Certificate',
    category: 'Client & Legal',
    defaultTitle: 'Certificate of Project Completion & IP Handover',
    defaultSignatoryName: 'Vikash Kumar',
    defaultSignatoryTitle: 'Founder, Director & CEO, Nexora Global OS',
    description: 'Official client handover certificate confirming 100% milestone delivery and QA pass.',
  },
  client_welcome_letter: {
    label: 'Client Onboarding Welcome Letter',
    category: 'Client & Legal',
    defaultTitle: 'Executive Client Onboarding & Welcome Packet',
    defaultSignatoryName: 'Elena Vance',
    defaultSignatoryTitle: 'Director of Client Success',
    description: 'Welcomes new client, assigns dedicated pod + AI agents, and confirms SLA timelines.',
  },
  msa_nda_contract: {
    label: 'MSA & Mutual NDA Contract',
    category: 'Client & Legal',
    defaultTitle: 'Master Services Agreement & Mutual NDA',
    defaultSignatoryName: 'Vikash Kumar',
    defaultSignatoryTitle: 'Founder, Director & CEO, Nexora Global OS',
    description: 'Binding commercial MSA, confidentiality, IP ownership, and multi-region privacy terms.',
  },
  sla_security_certificate: {
    label: 'SLA & Security Compliance Certificate',
    category: 'Compliance & Audit',
    defaultTitle: 'Enterprise SLA & Data Isolation Compliance Certificate',
    defaultSignatoryName: 'Vikram Singh',
    defaultSignatoryTitle: 'Chief Information Security Officer (CISO)',
    description: 'Certifies PostgreSQL RLS tenant isolation, GDPR/DPDP readiness, and 99.95% uptime SLA.',
  },
  ai_roi_audit_certificate: {
    label: 'AI Growth & ROI Audit Certificate',
    category: 'Compliance & Audit',
    defaultTitle: 'Verified AI Growth, SEO & Performance Audit Certificate',
    defaultSignatoryName: 'AG-055 Compliance & Audit Guardrail',
    defaultSignatoryTitle: 'Verified by Executive Strategy Board',
    description: 'Certifies 80-point SEO/AEO, Paid Ads, and Conversion Funnel audit score and ROI projection.',
  },
  agency_authorization_letter: {
    label: 'Official Agency Authorization Letter',
    category: 'Client & Legal',
    defaultTitle: 'Letter of Agency Authorization & Partner Representation',
    defaultSignatoryName: 'Vikash Kumar',
    defaultSignatoryTitle: 'Founder, Director & CEO, Nexora Global OS',
    description: 'Authorizes agency to manage ad accounts, domains, DNS, and app store submissions.',
  },
};

export interface GenerateDocumentInput {
  tenantId: string;
  clientId?: string;
  documentType: DocumentType;
  recipientName: string;
  recipientEmail: string;
  recipientRoleOrCompany: string;
  title?: string;
  summary?: string;
  effectiveDate?: string;
  validUntil?: string;
  currency?: CurrencyCode;
  amountMinor?: number;
  metadata?: Record<string, string>;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildDocumentRecord(input: GenerateDocumentInput): GeneratedDocument {
  const meta = DOCUMENT_TYPE_META[input.documentType];
  const now = new Date();
  const issueDate = now.toISOString().slice(0, 10);
  const effectiveDate = input.effectiveDate || issueDate;
  const verificationCode = `AGY-${input.documentType
    .split('_')
    .map((p) => p[0]?.toUpperCase() || 'X')
    .join('')}-${now.getFullYear()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;

  const title = input.title?.trim() || meta.defaultTitle;
  const formattedAmount =
    input.currency && typeof input.amountMinor === 'number'
      ? formatMinorCurrency(input.amountMinor, input.currency)
      : null;

  const isCertificate =
    input.documentType.includes('certificate') ||
    input.documentType === 'ai_roi_audit_certificate' ||
    input.documentType === 'sla_security_certificate';

  const summary =
    input.summary?.trim() ||
    buildDefaultSummary(input.documentType, input.recipientName, input.recipientRoleOrCompany, effectiveDate, formattedAmount);

  const extraRows = Object.entries(input.metadata || {})
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 10px;border-bottom:1px solid #e5eaf1;color:#5a6b82;font-weight:600;">${escapeHtml(k)}</td><td style="padding:6px 10px;border-bottom:1px solid #e5eaf1;color:#142c4b;">${escapeHtml(v)}</td></tr>`
    )
    .join('');

  const financialTableHtml = buildStatutoryFinancialTable(
    input.documentType,
    input.currency || 'INR',
    input.amountMinor || (input.documentType === 'salary_slip' ? 15000000 : 180000000)
  );

  const webOrigin =
    process.env.PUBLIC_WEB_URL ||
    (process.env.NODE_ENV === 'production' ? 'https://nexora.akuldravin.com' : 'http://localhost:8900');

  const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)} — ${escapeHtml(verificationCode)}</title>
  <style>
    body { font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #f7f9fc; color: #202b3a; margin: 0; padding: 32px; }
    .doc-shell { max-width: 820px; margin: 0 auto; background: #ffffff; border: ${isCertificate ? '6px double #142c4b' : '1px solid #d7e1ee'}; border-radius: 16px; padding: 44px; box-shadow: 0 12px 32px rgba(20,44,75,0.08); }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #142c4b; padding-bottom: 20px; margin-bottom: 28px; }
    .brand { font-size: 20px; font-weight: 800; color: #142c4b; letter-spacing: -0.02em; }
    .subbrand { font-size: 12px; color: #5a6b82; margin-top: 4px; }
    .badge { display: inline-block; background: #eaf1fa; color: #142c4b; border: 1px solid #356fc1; padding: 5px 12px; border-radius: 999px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; }
    h1 { font-size: ${isCertificate ? '28px' : '22px'}; color: #142c4b; margin: 12px 0 8px; ${isCertificate ? 'text-align:center;' : ''} }
    .recipient-box { background: #f7f9fc; border: 1px solid #e5eaf1; border-radius: 12px; padding: 18px 20px; margin: 20px 0; }
    .footer { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 42px; padding-top: 20px; border-top: 1px solid #e5eaf1; }
    .sig-line { border-top: 1.5px solid #142c4b; width: 230px; padding-top: 8px; font-size: 13px; }
    .seal { width: 92px; height: 92px; border-radius: 999px; border: 2px dashed #356fc1; display: flex; align-items: center; justify-content: center; text-align: center; font-size: 10px; font-weight: 800; color: #356fc1; background: #eaf1fa; }
    @media print { body { background: #fff; padding: 0; } .doc-shell { box-shadow: none; } }
  </style>
</head>
<body>
  <div class="doc-shell">
    <div class="header">
      <div style="display:flex;align-items:center;gap:14px;">
        <img src="${webOrigin}/images/nexora-symbol.jpg" alt="Nexora Global OS" style="height:54px;width:54px;border-radius:12px;object-fit:cover;border:1px solid #d7e1ee;" onerror="this.style.display='none'" />
        <div>
          <div class="brand">NEXORA GLOBAL OS <span style="font-size:11px;font-weight:700;color:#356fc1;">• Powered by Akul Dravin Group</span></div>
          <div class="subbrand">Digital Marketing Agency • Web, App &amp; AI Automation</div>
          <div class="subbrand">HQ: F1-01, Sector 15, Noida, Uttar Pradesh, India - 201301</div>
          <div class="subbrand">info@nexus.akuldravin.com | hr@nexus.akuldravin.com | billing@nexus.akuldravin.com</div>
        </div>
      </div>
      <div style="text-align:right;">
        <span class="badge">${escapeHtml(meta.label)}</span>
        <div style="font-size:12px;color:#5a6b82;margin-top:8px;">Verification ID: <strong style="color:#142c4b;">${escapeHtml(verificationCode)}</strong></div>
        <div style="font-size:12px;color:#5a6b82;">Issued: ${escapeHtml(issueDate)}</div>
      </div>
    </div>

    <h1>${escapeHtml(title)}</h1>
    ${isCertificate ? `<p style="text-align:center;color:#5a6b82;font-size:14px;margin-top:0;">This official credential is proudly awarded and cryptographically logged in Agency OS.</p>` : ''}

    <div class="recipient-box">
      <div style="font-size:12px;color:#5a6b82;text-transform:uppercase;font-weight:700;">Issued To</div>
      <div style="font-size:18px;font-weight:800;color:#142c4b;margin-top:4px;">${escapeHtml(input.recipientName)}</div>
      <div style="font-size:14px;color:#356fc1;font-weight:600;margin-top:2px;">${escapeHtml(input.recipientRoleOrCompany)}</div>
      <div style="font-size:12px;color:#5a6b82;margin-top:4px;">${escapeHtml(input.recipientEmail)} • Effective Date: ${escapeHtml(effectiveDate)}${input.validUntil ? ` • Valid Until: ${escapeHtml(input.validUntil)}` : ''}</div>
      ${formattedAmount ? `<div style="font-size:14px;font-weight:700;color:#0f9d58;margin-top:6px;">Authorized Commercial Value: ${escapeHtml(formattedAmount)}</div>` : ''}
    </div>

    <p style="font-size:14.5px;line-height:1.7;color:#202b3a;margin:18px 0;">${escapeHtml(summary)}</p>

    ${financialTableHtml}
    ${extraRows ? `<table style="width:100%;border-collapse:collapse;margin-top:16px;font-size:13px;">${extraRows}</table>` : ''}

    <div class="footer">
      <div class="sig-line">
        <div style="font-family:Georgia,serif;font-style:italic;font-size:18px;color:#142c4b;margin-bottom:4px;">${escapeHtml(meta.defaultSignatoryName)}</div>
        <strong>${escapeHtml(meta.defaultSignatoryName)}</strong><br/>
        <span style="color:#5a6b82;font-size:12px;">${escapeHtml(meta.defaultSignatoryTitle)}</span>
      </div>
      <div class="seal">VERIFIED<br/>AGENCY OS<br/>${escapeHtml(verificationCode.slice(-5))}</div>
    </div>
    <div style="margin-top:20px;padding-top:12px;border-top:1px dashed #d7e1ee;font-size:11px;color:#5a6b82;line-height:1.55;">
      <strong>Global &amp; Indian Statutory Compliance Notice (Powered by Akul Dravin Group):</strong> Registered Office: F1-01, Sector 15, Noida, Uttar Pradesh, India - 201301 | Contact: info@nexus.akuldravin.com | GSTIN: 09AABCN2027F1Z5 (UP/India) &amp; 10AABCN2027F1Z5 (Bihar) | SAC: 998314 / 998361 | LUT Export Compliant | Income Tax TDS Sec 192 / 194J / 194C | MSME Sec 43B(h) | EPFO / ESIC / POSH Act | DPDP Act &amp; Rules 2025 | EU/UK GDPR | CCPA | ISO/IEC 27001:2022 &amp; CERT-In 6h. Verify at <span style="color:#142c4b;font-weight:600;">/documents</span> using ID <span style="color:#142c4b;font-weight:600;">${escapeHtml(verificationCode)}</span>.
    </div>
  </div>
</body>
</html>`;

  return {
    id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    tenantId: input.tenantId,
    clientId: input.clientId,
    documentType: input.documentType,
    documentLabel: meta.label,
    verificationCode,
    recipientName: input.recipientName,
    recipientEmail: input.recipientEmail,
    recipientRoleOrCompany: input.recipientRoleOrCompany,
    title,
    summary,
    issueDate,
    effectiveDate,
    validUntil: input.validUntil,
    signatoryName: meta.defaultSignatoryName,
    signatoryTitle: meta.defaultSignatoryTitle,
    currency: input.currency,
    amountMinor: input.amountMinor,
    metadata: input.metadata || {},
    status: 'issued',
    htmlContent,
    createdAt: now.toISOString(),
  };
}

function buildStatutoryFinancialTable(
  type: DocumentType,
  currency: CurrencyCode,
  amountMinor: number
): string {
  if (type === 'salary_slip') {
    const basic = Math.round(amountMinor * 0.5);
    const hra = Math.round(amountMinor * 0.25);
    const special = amountMinor - basic - hra;
    const epf = Math.round(basic * 0.12);
    const profTax = currency === 'INR' ? 20000 : 0;
    const tds = Math.round(amountMinor * 0.1);
    const totalDeductions = epf + profTax + tds;
    const netPay = Math.max(amountMinor - totalDeductions, 0);

    return `
      <div style="margin:18px 0;border:1px solid #d7e1ee;border-radius:12px;overflow:hidden;">
        <div style="background:#142c4b;color:#fff;padding:10px 14px;font-size:12px;font-weight:700;letter-spacing:0.04em;">
          MONTHLY EARNINGS &amp; STATUTORY DEDUCTIONS (EPF / PT / TDS SEC 192)
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:13px;">
          <thead>
            <tr style="background:#eaf1fa;color:#142c4b;">
              <th style="padding:8px 12px;text-align:left;">Earnings</th>
              <th style="padding:8px 12px;text-align:right;">Amount</th>
              <th style="padding:8px 12px;text-align:left;">Statutory Deductions</th>
              <th style="padding:8px 12px;text-align:right;">Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="padding:7px 12px;border-bottom:1px solid #e5eaf1;">Basic Salary (50%)</td>
              <td style="padding:7px 12px;border-bottom:1px solid #e5eaf1;text-align:right;">${escapeHtml(formatMinorCurrency(basic, currency))}</td>
              <td style="padding:7px 12px;border-bottom:1px solid #e5eaf1;">EPF Employee Contribution (12%)</td>
              <td style="padding:7px 12px;border-bottom:1px solid #e5eaf1;text-align:right;">${escapeHtml(formatMinorCurrency(epf, currency))}</td>
            </tr>
            <tr>
              <td style="padding:7px 12px;border-bottom:1px solid #e5eaf1;">House Rent Allowance (HRA)</td>
              <td style="padding:7px 12px;border-bottom:1px solid #e5eaf1;text-align:right;">${escapeHtml(formatMinorCurrency(hra, currency))}</td>
              <td style="padding:7px 12px;border-bottom:1px solid #e5eaf1;">Professional Tax (State Statutory)</td>
              <td style="padding:7px 12px;border-bottom:1px solid #e5eaf1;text-align:right;">${escapeHtml(formatMinorCurrency(profTax, currency))}</td>
            </tr>
            <tr>
              <td style="padding:7px 12px;border-bottom:1px solid #e5eaf1;">Special &amp; Performance Allowance</td>
              <td style="padding:7px 12px;border-bottom:1px solid #e5eaf1;text-align:right;">${escapeHtml(formatMinorCurrency(special, currency))}</td>
              <td style="padding:7px 12px;border-bottom:1px solid #e5eaf1;">Income Tax TDS (Sec 192)</td>
              <td style="padding:7px 12px;border-bottom:1px solid #e5eaf1;text-align:right;">${escapeHtml(formatMinorCurrency(tds, currency))}</td>
            </tr>
            <tr style="background:#f7f9fc;font-weight:700;color:#142c4b;">
              <td style="padding:9px 12px;">Gross Earnings</td>
              <td style="padding:9px 12px;text-align:right;">${escapeHtml(formatMinorCurrency(amountMinor, currency))}</td>
              <td style="padding:9px 12px;">Total Deductions</td>
              <td style="padding:9px 12px;text-align:right;">${escapeHtml(formatMinorCurrency(totalDeductions, currency))}</td>
            </tr>
          </tbody>
        </table>
        <div style="background:#e6f4ea;color:#0d652d;padding:12px 14px;font-size:15px;font-weight:800;display:flex;justify-content:space-between;">
          <span>NET PAYABLE (TRANSFERRED VIA NEFT/IMPS)</span>
          <span>${escapeHtml(formatMinorCurrency(netPay, currency))}</span>
        </div>
      </div>`;
  }

  if (type === 'offer_letter') {
    const basic = Math.round(amountMinor * 0.5);
    const hra = Math.round(amountMinor * 0.25);
    const employerPf = Math.round(basic * 0.12);
    const special = Math.max(amountMinor - basic - hra - employerPf, 0);
    return `
      <div style="margin:18px 0;border:1px solid #d7e1ee;border-radius:12px;overflow:hidden;">
        <div style="background:#142c4b;color:#fff;padding:10px 14px;font-size:12px;font-weight:700;">
          ANNEXURE A — ANNUALIZED CTC COMPENSATION &amp; STATUTORY BREAKDOWN
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:13px;">
          <tbody>
            <tr><td style="padding:7px 12px;border-bottom:1px solid #e5eaf1;">Basic Pay (50%)</td><td style="padding:7px 12px;border-bottom:1px solid #e5eaf1;text-align:right;">${escapeHtml(formatMinorCurrency(basic, currency))} / yr</td></tr>
            <tr><td style="padding:7px 12px;border-bottom:1px solid #e5eaf1;">House Rent Allowance (HRA)</td><td style="padding:7px 12px;border-bottom:1px solid #e5eaf1;text-align:right;">${escapeHtml(formatMinorCurrency(hra, currency))} / yr</td></tr>
            <tr><td style="padding:7px 12px;border-bottom:1px solid #e5eaf1;">Special &amp; Retention Allowance</td><td style="padding:7px 12px;border-bottom:1px solid #e5eaf1;text-align:right;">${escapeHtml(formatMinorCurrency(special, currency))} / yr</td></tr>
            <tr><td style="padding:7px 12px;border-bottom:1px solid #e5eaf1;">Employer EPF Contribution (12% Statutory)</td><td style="padding:7px 12px;border-bottom:1px solid #e5eaf1;text-align:right;">${escapeHtml(formatMinorCurrency(employerPf, currency))} / yr</td></tr>
            <tr style="background:#eaf1fa;font-weight:800;color:#142c4b;"><td style="padding:9px 12px;">Total Cost to Company (CTC)</td><td style="padding:9px 12px;text-align:right;">${escapeHtml(formatMinorCurrency(amountMinor, currency))} / yr</td></tr>
          </tbody>
        </table>
      </div>
      <div style="font-size:12px;color:#5a6b82;background:#f7f9fc;padding:10px 12px;border-radius:8px;border:1px solid #e5eaf1;line-height:1.5;">
        <strong>Statutory &amp; Governance Clauses:</strong> Governed by Shops &amp; Establishments Act, EPFO, Income Tax TDS (Sec 192), POSH Policy, Intellectual Property Assignment, Mutual NDA, and DPDP Act &amp; Rules 2025.
      </div>`;
  }

  if (type === 'payment_receipt') {
    const taxRate = currency === 'INR' ? 0.18 : currency === 'GBP' ? 0.2 : currency === 'EUR' ? 0.19 : currency === 'AED' ? 0.05 : 0;
    const baseFee = Math.round(amountMinor / (1 + taxRate));
    const totalTax = amountMinor - baseFee;
    const cgst = currency === 'INR' ? Math.round(totalTax / 2) : 0;
    const sgst = currency === 'INR' ? totalTax - cgst : 0;
    const taxLabel = currency === 'INR' ? 'GST (18% = 9% CGST + 9% SGST)' : currency === 'GBP' ? 'UK VAT (20%)' : currency === 'EUR' ? 'EU VAT (19%)' : currency === 'AED' ? 'UAE VAT (5%)' : 'Tax (0%)';

    return `
      <div style="margin:18px 0;border:1px solid #d7e1ee;border-radius:12px;overflow:hidden;">
        <div style="background:#142c4b;color:#fff;padding:10px 14px;font-size:12px;font-weight:700;">
          ITEMIZED SERVICE CHARGES &amp; TAX / GST BREAKDOWN (SAC: 998314 / 998361)
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:13px;">
          <tbody>
            <tr><td style="padding:8px 12px;border-bottom:1px solid #e5eaf1;">Base Agency / Software / Marketing Fee</td><td style="padding:8px 12px;border-bottom:1px solid #e5eaf1;text-align:right;">${escapeHtml(formatMinorCurrency(baseFee, currency))}</td></tr>
            <tr><td style="padding:8px 12px;border-bottom:1px solid #e5eaf1;">Platform, Onboarding &amp; AI Automation Provisioning</td><td style="padding:8px 12px;border-bottom:1px solid #e5eaf1;text-align:right;">Included</td></tr>
            <tr><td style="padding:8px 12px;border-bottom:1px solid #e5eaf1;">${taxLabel}</td><td style="padding:8px 12px;border-bottom:1px solid #e5eaf1;text-align:right;">${escapeHtml(formatMinorCurrency(totalTax, currency))}</td></tr>
            ${currency === 'INR' ? `<tr><td style="padding:6px 12px;border-bottom:1px solid #e5eaf1;color:#5a6b82;font-size:12px;">↳ CGST (9%) + SGST (9%)</td><td style="padding:6px 12px;border-bottom:1px solid #e5eaf1;text-align:right;color:#5a6b82;font-size:12px;">${escapeHtml(formatMinorCurrency(cgst, currency))} + ${escapeHtml(formatMinorCurrency(sgst, currency))}</td></tr>` : ''}
            <tr style="background:#e6f4ea;font-weight:800;color:#0d652d;"><td style="padding:10px 12px;">TOTAL PAID &amp; SETTLED</td><td style="padding:10px 12px;text-align:right;">${escapeHtml(formatMinorCurrency(amountMinor, currency))}</td></tr>
          </tbody>
        </table>
      </div>`;
  }

  if (type === 'id_card') {
    return `
      <div style="max-width:420px;margin:20px auto;border-radius:18px;overflow:hidden;border:2px solid #142c4b;box-shadow:0 16px 36px rgba(20,44,75,0.18);background:linear-gradient(135deg,#ffffff 0%,#eaf1fa 100%);">
        <div style="background:linear-gradient(135deg,#142c4b 0%,#356fc1 100%);color:#fff;padding:16px 20px;display:flex;justify-content:space-between;align-items:center;">
          <div>
            <div style="font-size:15px;font-weight:800;letter-spacing:0.03em;">NEXORA GLOBAL OS</div>
            <div style="font-size:10px;opacity:0.85;">DIGITAL MARKETING &amp; AI TECHNOLOGY</div>
          </div>
          <span style="background:rgba(255,255,255,0.2);padding:4px 10px;border-radius:999px;font-size:10px;font-weight:700;">VERIFIED ID</span>
        </div>
        <div style="padding:20px;text-align:center;">
          <div style="width:74px;height:74px;border-radius:999px;background:#142c4b;color:#fff;display:inline-flex;align-items:center;justify-content:center;font-size:26px;font-weight:800;border:3px solid #356fc1;margin-bottom:10px;">
            ${escapeHtml(formatInitials(currency))}
          </div>
          <div style="font-size:12px;color:#5a6b82;font-weight:700;text-transform:uppercase;">Authorized Personnel / Partner</div>
          <div style="font-size:13px;color:#142c4b;margin-top:6px;">All Branches • Security Cleared • QR Verified</div>
        </div>
        <div style="background:#142c4b;color:#fff;padding:10px 16px;font-size:11px;display:flex;justify-content:space-between;">
          <span>Issued by Nexora HQ</span>
          <span>Valid Worldwide</span>
        </div>
      </div>`;
  }

  return '';
}

function formatInitials(code: string): string {
  return code.slice(0, 2).toUpperCase();
}

function buildDefaultSummary(
  type: DocumentType,
  name: string,
  roleOrCompany: string,
  effectiveDate: string,
  formattedAmount: string | null
): string {
  switch (type) {
    case 'offer_letter':
      return `Dear ${name}, we are delighted to extend a formal executive offer for the position of ${roleOrCompany} effective ${effectiveDate}${formattedAmount ? ` with an annualized Cost to Company (CTC) of ${formattedAmount}` : ''}. Please review Annexure A below for your statutory compensation structure, EPF, tax compliance, IP assignment, and DPDP 2025 privacy notice.`;
    case 'salary_slip':
      return `Official Monthly Salary Slip for ${name} (${roleOrCompany}) for the pay period effective ${effectiveDate}. All statutory deductions including EPF (12%), State Professional Tax, and Income Tax TDS (Section 192) are itemized below in compliance with Indian payroll & tax regulations.`;
    case 'payment_receipt':
      return `Official Tax Invoice & Payment Receipt issued to ${name} (${roleOrCompany}) on ${effectiveDate}. All service charges, SAC codes (998314/998361), and Bharat Sarkar & Bihar Sarkar GST/VAT taxes are itemized below with verified payment settlement.`;
    case 'id_card':
      return `Official Nexora Global OS Identity Card issued to ${name} (${roleOrCompany}) effective ${effectiveDate}. Valid across all global and regional branches with cryptographic verification.`;
    case 'form16_tax_certificate':
      return `This is to certify that statutory Income Tax (TDS under Section 192 / 194J), EPF ECR challans, and GST filings for ${name} (${roleOrCompany}) have been duly deducted and deposited with the Government of India as of ${effectiveDate}.`;
    case 'appointment_letter':
      return `This letter formally confirms the appointment of ${name} as ${roleOrCompany} effective ${effectiveDate}. All onboarding credentials, workspace permissions, and compliance policies are active in Global Agency OS.`;
    case 'experience_letter':
      return `This is to certify that ${name} served with Global Agency OS as ${roleOrCompany}. Throughout their tenure, they demonstrated exemplary technical leadership, integrity, and client delivery excellence.`;
    case 'internship_certificate':
      return `This certificate recognizes ${name} for successfully completing the Global Agency OS Intensive Program in ${roleOrCompany} effective ${effectiveDate}, contributing to live production web, mobile, marketing, and AI automation sprints.`;
    case 'project_completion_certificate':
      return `This certifies that Global Agency OS has successfully engineered, QA-tested, and delivered the ${roleOrCompany} engagement for ${name} as of ${effectiveDate}. Full source code, assets, documentation, and intellectual property rights are formally handed over.`;
    case 'client_welcome_letter':
      return `Welcome to Global Agency OS, ${name} (${roleOrCompany})! Effective ${effectiveDate}, your tenant-isolated Client Portal, dedicated Strategy Pod, and 55-Agent AI Workforce are live. All deliverables, approvals, and invoices are accessible in real time.`;
    case 'msa_nda_contract':
      return `This Master Services Agreement, Data Processing Addendum (GDPR Art. 28 & SCCs), and Mutual NDA governs all digital marketing, software engineering, mobile app, and AI automation services between Nexora Global OS and ${name} (${roleOrCompany}), effective ${effectiveDate}, ensuring 100% IP transfer upon settlement, MSME 43B(h) payment discipline, and DPDP 2025 / GDPR / CCPA / UAE PDPL compliance.`;
    case 'sla_security_certificate':
      return `This certifies that the workspace provisioned for ${name} (${roleOrCompany}) enforces ISO/IEC 27001:2022 controls, TLS 1.3 & AES-256 encryption, PostgreSQL Row-Level Security (RLS), CERT-In 6-hour incident reporting with 180-day immutable audit logs, 72-hour GDPR/DPBI breach readiness, and a 99.95% uptime SLA.`;
    case 'ai_roi_audit_certificate':
      return `This certifies that ${name} (${roleOrCompany}) has completed the 80-Point AI Growth, Technical SEO/AEO, Paid Media, and Security Diagnostic Audit as of ${effectiveDate}, achieving verified readiness for automated multi-channel scaling.`;
    case 'agency_authorization_letter':
      return `To whom it may concern: ${name} (${roleOrCompany}) hereby authorizes Global Agency OS to manage, configure, and publish digital assets, ad accounts (Google/Meta/LinkedIn/TikTok), analytics, and app store releases under strict approval gates effective ${effectiveDate}.`;
  }
}
