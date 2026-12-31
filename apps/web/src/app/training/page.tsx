'use client';

import Link from 'next/link';
import React, { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Pause,
  Play,
  Printer,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

interface Slide {
  number: string;
  tag: string;
  title: string;
  subtitle: string;
  bullets: string[];
  highlightMetric: string;
  image: string;
}

const PPT_SLIDES: Slide[] = [
  {
    number: '01 / 08',
    tag: 'JANUARY 1, 2027 GRAND LAUNCH',
    title: 'Nexora Global OS — World’s Most Powerful AI Agency Platform',
    subtitle: 'Unifying Digital Marketing, Full-Stack Software, Mobile Apps & 55 Specialist AI Agents.',
    bullets: [
      '12 Service Categories across US, UK, EU, UAE & India',
      '24 Transparent Monthly Retainers & One-Time Fixed Packages',
      'Zero-Touch Autopilot: Lead -> Proposal -> Invoice -> Project -> Certificate',
    ],
    highlightMetric: '7:1 Verified Client ROAS • 55 AI Agents',
    image: '/images/launch-2027-hero.jpg',
  },
  {
    number: '02 / 08',
    tag: 'A-TO-Z PRICING & TRANSPARENT GST',
    title: '24 Monthly & One-Time Plans With Full Tax Breakdown',
    subtitle: 'Every rupee and dollar itemized: Base Fee, Platform Setup, CGST/SGST (18%) or VAT, and Ad Spend Pass-Through.',
    bullets: [
      'Monthly Retainers: SEO/AEO, Social & Reels, Paid Ads, Dev Pods, AI Ops, Cloud Security',
      'One-Time Sprints: Websites ($599–$4,999), Shopify, SaaS MVP, iOS/Android Mobile App',
      'Live Multi-Currency Engine: USD, INR, AED, GBP, EUR with automatic tax calculation',
    ],
    highlightMetric: 'Zero Hidden Fees • Separate Ad Spend Tracking',
    image: '/images/social-media-studio.jpg',
  },
  {
    number: '03 / 08',
    tag: 'SECURITY ARCHITECTURE',
    title: '1 ID = 1 Active Session & Strict Personal Client Isolation',
    subtitle: 'Enterprise security where every client sees ONLY their own dashboard, invoices, approvals, and certificates.',
    bullets: [
      'scrypt Password Hashing + Cryptographic 256-Bit Opaque Session Tokens',
      'Single Active Session per Login ID (New login revokes older sessions)',
      'PostgreSQL Row-Level Security (RLS) + Brute-Force Rate Limiting + Audit Logs',
    ],
    highlightMetric: 'Zero Cross-Tenant Leaks • DPDP 2025 & GDPR Ready',
    image: '/images/web-mobile-studio.jpg',
  },
  {
    number: '04 / 08',
    tag: 'MULTI-GATEWAY & DYNAMIC QR PAYMENTS',
    title: '7 Pluggable Payment Gateways + Instant UPI / BharatQR',
    subtitle: 'Accept instant QR Code payments today and plug in Stripe, Razorpay, PayPal, Cashfree, or PhonePe via .env keys.',
    bullets: [
      'Dynamic SVG QR Code + upi://pay deep link generated per order & invoice',
      'Auto-reconciles Invoice status to Paid upon verification',
      'Automatically issues GST Tax Invoice & Payment Settlement Receipt',
    ],
    highlightMetric: '7 Gateways Ready • Instant QR Settlement',
    image: '/images/customer-success-real.jpg',
  },
  {
    number: '05 / 08',
    tag: 'STATUTORY HR & COMPLIANCE STUDIO',
    title: 'Premium Offer Letters, Salary Slips & Verifiable Certificates',
    subtitle: '12 official document types compliant with Shops & Establishments, EPFO, TDS Sec 192, GST, and DPDP Act 2025.',
    bullets: [
      'Monthly Salary Slip: Basic, HRA, Special Allowance, EPF 12%, Prof. Tax, TDS & Net Pay',
      'Premium Offer Letter with Annexure A CTC Table + IP/NDA/POSH clauses',
      'Public Cryptographic Verification ID (AGY-...) for every certificate & receipt',
    ],
    highlightMetric: '12 Official Templates • 1-Click Print / PDF',
    image: '/images/launch-2027-hero.jpg',
  },
  {
    number: '06 / 08',
    tag: 'FULL-STACK WEB + MOBILE APP',
    title: 'Next.js Web Platform + Expo React Native iOS & Android App',
    subtitle: 'Shared TypeScript contracts (@agency/types) powering web, API, and native mobile apps in real time.',
    bullets: [
      'Client Mobile Mode: Overview, Pricing A-Z, Approvals, QR Billing & Certificates',
      'Team Mobile Mode: Tasks, 55 AI Agents Runner, Attendance & Directory',
      '1-Click Mobile Autopilot for instant client & project provisioning',
    ],
    highlightMetric: 'Web + iOS + Android • 100% Unified API',
    image: '/images/web-mobile-studio.jpg',
  },
  {
    number: '07 / 08',
    tag: '55-AGENT AI WORKFORCE',
    title: 'WF-01 to WF-10 Automated Workflows With Human Gates',
    subtitle: 'AI executes research, competitor ad intelligence, SEO crawls, and drafting — humans approve spend & deploys.',
    bullets: [
      'WF-03 Competitor Ad Spy (AG-024 & AG-025) extracts hooks, offers & CTAs',
      'AG-008 Lead Qualifier + AG-012 Proposal Generator close deals in seconds',
      'AG-055 Compliance & Audit Guardrail logs every action immutably',
    ],
    highlightMetric: '55 Agents • 10 Core Workflows • Budget Capped',
    image: '/images/social-media-studio.jpg',
  },
  {
    number: '08 / 08',
    tag: 'TRAINING & ROLLOUT ROADMAP',
    title: 'Ready for January 1, 2027 Global Rollout',
    subtitle: 'Complete onboarding SOPs, registration guide, and PDF training manual included below.',
    bullets: [
      'Step 1: Register Personal Client ID at /login with strong password',
      'Step 2: Select Monthly or One-Time Plan at /pricing & pay via QR/Gateway',
      'Step 3: Track live deliverables, approvals & GST receipts in /portal',
    ],
    highlightMetric: 'Zero-Touch Onboarding • Launch Ready',
    image: '/images/customer-success-real.jpg',
  },
];

const TRAINING_MODULES = [
  {
    module: 'Module 1: Registration & 1-ID-1-Session Security',
    steps: [
      'Visit /login from the header and choose "Create Personal Client ID".',
      'Enter Full Name, Work Email, Password (minimum 8 characters), and Brand/Company Name.',
      'Your account is assigned a unique Client ID (e.g. client-1798...) with scrypt password hashing.',
      'Only ONE active session is allowed per ID — signing in elsewhere automatically revokes the older session.',
    ],
  },
  {
    module: 'Module 2: Selecting Plans, Charges & GST Breakdown',
    steps: [
      'Open /pricing to compare all 24 Monthly Retainers and One-Time Fixed Packages.',
      'Switch currency (USD, INR, AED, GBP, EUR) and toggle Annual Commitment for 15%–20% savings.',
      'Use /services Quote Builder for custom complexity + regional tax calculation (India 18% GST, UK 20% VAT, EU 19% VAT, UAE 5% VAT).',
    ],
  },
  {
    module: 'Module 3: Multi-Gateway & Dynamic QR Code Payments',
    steps: [
      'Click "Pay Now (QR / Gateway)" on any plan or unpaid invoice in /portal.',
      'Choose Instant Dynamic QR Code (UPI/BharatQR) or Razorpay / Stripe / PayPal / Cashfree / PhonePe / Bank Wire.',
      'Scan the generated SVG QR code, enter UTR/reference, and click Confirm — an itemized GST Tax Invoice & Payment Receipt is auto-issued.',
    ],
  },
  {
    module: 'Module 4: Statutory Offer Letters, Salary Slips & Certificates',
    steps: [
      'Open /documents to generate any of 12 official templates (Offer Letter, Monthly Salary Slip, Payment Receipt, Completion Certificate, MSA/NDA).',
      'Every Salary Slip includes Basic, HRA, Special Allowance, EPF (12%), Professional Tax, and TDS (Sec 192).',
      'Click "Print / PDF" to save as PDF or verify any document publicly using its AGY-... verification code.',
    ],
  },
];

export default function TrainingAndPptPage() {
  const [slideIdx, setSlideIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [pdfMode, setPdfMode] = useState(false);

  useEffect(() => {
    if (!autoPlay || pdfMode) return;
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % PPT_SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [autoPlay, pdfMode]);

  const currentSlide = PPT_SLIDES[slideIdx]!;

  const handlePrintPdf = () => {
    setPdfMode(true);
    setTimeout(() => {
      window.print();
    }, 250);
  };

  const handleDownloadPdfHtml = () => {
    const slidesHtml = PPT_SLIDES.map(
      (s) => `
      <div style="page-break-after:always;border:1px solid #d7e1ee;border-radius:16px;padding:36px;margin-bottom:24px;background:#ffffff;">
        <div style="font-size:11px;font-weight:800;color:#356fc1;">${s.tag} • SLIDE ${s.number}</div>
        <h2 style="color:#142c4b;margin:8px 0;">${s.title}</h2>
        <p style="color:#5a6b82;font-size:14px;">${s.subtitle}</p>
        <ul style="font-size:13.5px;line-height:1.7;color:#202b3a;">${s.bullets.map((b) => `<li>${b}</li>`).join('')}</ul>
        <div style="background:#e6f4ea;color:#0d652d;padding:8px 12px;border-radius:8px;font-weight:700;font-size:12.5px;display:inline-block;">${s.highlightMetric}</div>
      </div>`
    ).join('');
    const modulesHtml = TRAINING_MODULES.map(
      (m) => `
      <div style="border:1px solid #d7e1ee;border-radius:12px;padding:20px;margin-bottom:16px;background:#f7f9fc;">
        <h3 style="color:#142c4b;margin:0 0 8px;">${m.module}</h3>
        <ol style="font-size:13px;line-height:1.6;color:#202b3a;margin:0;padding-left:18px;">${m.steps.map((st) => `<li>${st}</li>`).join('')}</ol>
      </div>`
    ).join('');
    const doc = `<!DOCTYPE html><html><head><meta charset="utf-8"/><title>Nexora Global OS 2027 PPT & Training Kit</title><style>body{font-family:Inter,sans-serif;background:#f7f9fc;padding:32px;max-width:900px;margin:0 auto;}@media print{body{background:#fff;padding:0;}}</style></head><body><h1 style="color:#142c4b;">Nexora Global OS — 2027 Launch PPT Deck &amp; Training Manual</h1>${slidesHtml}<h2 style="color:#142c4b;">Official Training Kit &amp; Statutory Compliance</h2>${modulesHtml}</body></html>`;
    const blob = new Blob([doc], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Nexora-Global-OS-2027-PPT-Training-Kit.html';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="container-page" style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      {/* Header Controls */}
      <section className="panel no-print" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 14 }}>
        <div>
          <span className="badge"><Sparkles size={13} /> 2027 Executive PPT & PDF Training Kit</span>
          <h1 style={{ margin: '8px 0 4px', fontSize: 28, color: 'var(--color-navy)' }}>
            Interactive Pitch Deck (PPT) & Official Training Manual
          </h1>
          <p style={{ margin: 0, fontSize: 14, color: 'var(--color-muted)' }}>
            Animated 8-slide executive presentation + complete step-by-step PDF training kit for clients, HR, and agency teams.
          </p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => setPdfMode((v) => !v)}
          >
            <FileText size={15} /> {pdfMode ? 'Interactive Slide Mode' : 'Full PDF View Mode'}
          </button>
          <button type="button" className="btn btn-primary" onClick={handlePrintPdf}>
            <Printer size={15} /> Save as PDF (Print)
          </button>
          <button type="button" className="btn btn-navy" onClick={handleDownloadPdfHtml}>
            <Download size={15} /> Download Training Kit
          </button>
        </div>
      </section>

      {/* Interactive Animated PPT Deck OR Full PDF Print Mode */}
      {!pdfMode ? (
        <section
          key={currentSlide.number}
          className="panel slide-animate"
          style={{
            background: 'linear-gradient(135deg, #10243F 0%, #142C4B 60%, #24508F 100%)',
            color: '#FFFFFF',
            display: 'grid',
            gap: 24,
            alignItems: 'center',
          }}
        >
          <div className="grid-responsive grid-responsive-2" style={{ alignItems: 'center', gap: 24 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="badge" style={{ background: 'rgba(255,255,255,0.16)', color: '#fff' }}>
                  {currentSlide.tag}
                </span>
                <span className="mono" style={{ fontSize: 12, color: '#93C5FD', fontWeight: 700 }}>
                  SLIDE {currentSlide.number}
                </span>
              </div>
              <h2 style={{ margin: 0, fontSize: 28, lineHeight: 1.2 }}>{currentSlide.title}</h2>
              <p style={{ margin: 0, fontSize: 14.5, color: 'rgba(255,255,255,0.85)', lineHeight: 1.6 }}>
                {currentSlide.subtitle}
              </p>
              <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13.5 }}>
                {currentSlide.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
              <div
                style={{
                  background: 'rgba(255,255,255,0.12)',
                  padding: '10px 14px',
                  borderRadius: 10,
                  fontSize: 13,
                  fontWeight: 700,
                  color: '#86EFAC',
                }}
              >
                {currentSlide.highlightMetric}
              </div>
            </div>

            <div style={{ borderRadius: 14, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.2)' }}>
              <img
                src={currentSlide.image}
                alt={currentSlide.title}
                style={{ width: '100%', height: 300, objectFit: 'cover', display: 'block' }}
              />
            </div>
          </div>

          {/* Slide Controls */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, borderTop: '1px solid rgba(255,255,255,0.15)', paddingTop: 14 }}>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="btn btn-outline"
                style={{ background: '#fff', padding: '7px 12px', fontSize: 12 }}
                onClick={() => setSlideIdx((s) => (s - 1 + PPT_SLIDES.length) % PPT_SLIDES.length)}
              >
                <ChevronLeft size={15} /> Prev
              </button>
              <button
                type="button"
                className="btn btn-outline"
                style={{ background: '#fff', padding: '7px 12px', fontSize: 12 }}
                onClick={() => setSlideIdx((s) => (s + 1) % PPT_SLIDES.length)}
              >
                Next <ChevronRight size={15} />
              </button>
              <button
                type="button"
                className="btn btn-primary"
                style={{ padding: '7px 12px', fontSize: 12 }}
                onClick={() => setAutoPlay((v) => !v)}
              >
                {autoPlay ? <Pause size={14} /> : <Play size={14} />} {autoPlay ? 'Pause Auto-Slide' : 'Auto-Play'}
              </button>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              {PPT_SLIDES.map((s, idx) => (
                <button
                  key={s.number}
                  type="button"
                  onClick={() => setSlideIdx(idx)}
                  style={{
                    width: idx === slideIdx ? 24 : 10,
                    height: 10,
                    borderRadius: 999,
                    border: 'none',
                    cursor: 'pointer',
                    background: idx === slideIdx ? '#93C5FD' : 'rgba(255,255,255,0.35)',
                  }}
                  aria-label={`Go to slide ${idx + 1}`}
                />
              ))}
            </div>
          </div>
        </section>
      ) : (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {PPT_SLIDES.map((slide) => (
            <div key={slide.number} className="panel print-page-break" style={{ display: 'grid', gap: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="badge">{slide.tag}</span>
                <span className="mono" style={{ fontSize: 12, fontWeight: 700 }}>SLIDE {slide.number}</span>
              </div>
              <h2 style={{ margin: 0, fontSize: 22, color: 'var(--color-navy)' }}>{slide.title}</h2>
              <p style={{ margin: 0, fontSize: 14, color: 'var(--color-muted)' }}>{slide.subtitle}</p>
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, display: 'flex', flexDirection: 'column', gap: 6 }}>
                {slide.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
              <div className="badge badge-success" style={{ width: 'fit-content' }}>{slide.highlightMetric}</div>
            </div>
          ))}
        </section>
      )}

      {/* Official PDF Training Kit */}
      <section className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <span className="badge badge-success"><BookOpen size={13} /> Official Training Kit (PDF Ready)</span>
            <h2 style={{ margin: '8px 0 4px', fontSize: 22, color: 'var(--color-navy)' }}>
              End-to-End Operations, Registration & Compliance Manual
            </h2>
          </div>
          <div style={{ display: 'flex', gap: 8 }} className="no-print">
            <Link href="/login" className="btn btn-outline" style={{ fontSize: 13 }}>
              <ShieldCheck size={14} /> Open Registration Guide
            </Link>
            <Link href="/documents" className="btn btn-primary" style={{ fontSize: 13 }}>
              <Award size={14} /> Open Document Studio
            </Link>
          </div>
        </div>

        <div className="grid-responsive grid-responsive-2">
          {TRAINING_MODULES.map((mod) => (
            <div key={mod.module} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <h3 style={{ margin: 0, fontSize: 16, color: 'var(--color-navy)' }}>{mod.module}</h3>
              <ol style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: 'var(--color-text)', display: 'flex', flexDirection: 'column', gap: 6, lineHeight: 1.5 }}>
                {mod.steps.map((st) => (
                  <li key={st}>{st}</li>
                ))}
              </ol>
            </div>
          ))}
        </div>

        {/* Detailed Global & Bharat/Bihar Tax & Statutory Matrix */}
        <div className="card" style={{ marginTop: 8 }}>
          <h3 style={{ margin: '0 0 10px', fontSize: 16, color: 'var(--color-navy)' }}>
            Global &amp; Bharat / Bihar Statutory Tax &amp; Compliance Matrix
          </h3>
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Jurisdiction / Law</th>
                  <th>Applicable Rate / Rule</th>
                  <th>Scope &amp; Implementation in Nexora OS</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>India (Bharat + Bihar GST)</strong></td>
                  <td>18% GST (9% CGST + 9% SGST / 18% IGST)</td>
                  <td>Auto-itemized on Payment Receipts &amp; Quotes (SAC 998314 / 998361); 0% under LUT Export</td>
                </tr>
                <tr>
                  <td><strong>India Payroll &amp; TDS</strong></td>
                  <td>EPF 12% • Prof. Tax • TDS Sec 192 / 194J</td>
                  <td>Itemized on Salary Slips &amp; Form 16 Compliance Certificates</td>
                </tr>
                <tr>
                  <td><strong>Data Privacy (Global)</strong></td>
                  <td>DPDP 2025 • GDPR • CCPA • UAE PDPL</td>
                  <td>1-ID-1-Session isolation, Art. 28 DPA, 72h breach readiness</td>
                </tr>
                <tr>
                  <td><strong>Security &amp; Cyber</strong></td>
                  <td>ISO/IEC 27001:2022 • CERT-In (6h)</td>
                  <td>TLS 1.3, AES-256, RLS tenant isolation, 180-day audit logs</td>
                </tr>
                <tr>
                  <td><strong>International VAT</strong></td>
                  <td>UK 20% • EU 19% • UAE 5% • US 0%</td>
                  <td>Live currency &amp; regional tax calculation across USD, GBP, EUR, AED, INR</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
