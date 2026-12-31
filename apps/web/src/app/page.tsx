'use client';

import Link from 'next/link';
import React, { useEffect, useState } from 'react';
import { Lead, ServiceCatalogItem } from '@agency/types';
import {
  ArrowRight,
  Award,
  Bot,
  Calendar,
  CheckCircle2,
  Globe2,
  Layers,
  LayoutTemplate,
  Shield,
  Smartphone,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import { apiFetch } from '../lib/api';
import { LaunchShowcaseSlider } from '../components/LaunchShowcaseSlider';

const TRUST_METRICS = [
  { value: '7:1', label: 'Avg Verified Client ROI' },
  { value: '55', label: 'Specialist AI Agents' },
  { value: '50,000+', label: 'Workflows & Campaigns' },
  { value: '4.9 / 5', label: 'Enterprise CSAT Score' },
];

const PRICING_TIERS = [
  {
    name: 'Launch Growth',
    priceInr: '₹39,999',
    priceUsd: '$499 / mo',
    badge: 'Startups & Local',
    featured: false,
    features: [
      'Technical SEO + On-Page Optimization',
      '12 Monthly Social Posts & Calendar',
      'Client Portal & Approval Queue Access',
      'Monthly Executive Attribution Report',
    ],
  },
  {
    name: 'Flagship AI Growth OS',
    priceInr: '₹89,999',
    priceUsd: '$1,099 / mo',
    badge: 'Most Popular • Full-Stack + AI',
    featured: true,
    features: [
      'Google + Meta Performance Ads + WF-03 Competitor Intelligence',
      'Dedicated Account Manager + 55-Agent AI Workforce',
      'High-Converting Next.js / Shopify Funnel Optimization',
      'Closed-Loop Revenue Attribution + iOS/Android Client App',
      'Zero Hidden Fees — Ad Spend Tracked Separately',
    ],
  },
  {
    name: 'Enterprise Custom',
    priceInr: 'Custom',
    priceUsd: 'Milestone / Retainer',
    badge: 'Global & Multi-Region',
    featured: false,
    features: [
      'Custom SaaS, ERP, CRM & React Native Mobile Apps',
      'Multi-Country Tax, Currency & Language Localization',
      'Dedicated PostgreSQL RLS Tenant & Security Audit',
      '24/7 Priority SLA & Custom AI Agent Training',
    ],
  },
];

const PILLARS = [
  {
    title: 'Growth & Social Studio',
    desc: 'SEO, AEO/GEO, Performance Ads, Competitor Intelligence, Reels & Creative Studio.',
    icon: Globe2,
    image: '/images/social-media-studio.jpg',
  },
  {
    title: 'Technology & Mobile Apps',
    desc: 'Next.js, WordPress, Shopify, Custom SaaS, Node.js APIs & iOS/Android Expo Apps.',
    icon: Layers,
    image: '/images/web-mobile-studio.jpg',
  },
  {
    title: '55-Agent AI Workforce',
    desc: 'Reusable specialist agents across 10 departments with human-in-the-loop approval gates.',
    icon: Bot,
    image: '/images/launch-2027-hero.jpg',
  },
  {
    title: 'Isolated Client & Admin OS',
    desc: '1-ID-1-Session Client Portal, CRM, Multi-Gateway QR Billing, Salary Slips & Certificates.',
    icon: Shield,
    image: '/images/customer-success-real.jpg',
  },
];

interface CmsBanner {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  discountCode?: string;
  discountPercent?: number;
  ctaText: string;
  ctaHref: string;
  active: boolean;
}

export default function HomePage() {
  const [services, setServices] = useState<ServiceCatalogItem[]>([]);
  const [banners, setBanners] = useState<CmsBanner[]>([]);
  const [autoScores, setAutoScores] = useState<{ seoScore: number; aioScore: number; geoScore: number } | null>(null);
  const [monthlyAdSpend, setMonthlyAdSpend] = useState(15000);
  const [funnelStep, setFunnelStep] = useState<1 | 2>(1);
  const [form, setForm] = useState({
    name: '',
    email: '',
    company: '',
    country: 'IN',
    serviceInterest: 'Flagship AI Growth OS (₹89,999/mo)',
    budgetCurrency: 'INR',
    estimatedBudgetMinor: 8999900,
    consentMarketing: true,
  });
  const [submitting, setSubmitting] = useState(false);
  const [createdLead, setCreatedLead] = useState<Lead | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<ServiceCatalogItem[]>('/services', {}, false)
      .then((res) => {
        if (res.success && res.data) setServices(res.data);
      })
      .catch(() => {});
    apiFetch<CmsBanner[]>('/cms/banners', {}, false)
      .then((res) => {
        if (res.success && res.data) setBanners(res.data.filter((b) => b.active));
      })
      .catch(() => {});
    apiFetch<{ latestCycle: { seoScore: number; aioScore: number; geoScore: number } }>('/growth/autonomous/status', {}, false)
      .then((res) => {
        if (res.success && res.data?.latestCycle) setAutoScores(res.data.latestCycle);
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await apiFetch<Lead>(
        '/public/leads',
        {
          method: 'POST',
          body: JSON.stringify({
            ...form,
            source: 'free_audit',
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
          }),
        },
        false
      );
      if (res.success && res.data) {
        setCreatedLead(res.data);
      } else {
        setErrorMsg(res.error?.message || 'Submission failed.');
      }
    } catch {
      setErrorMsg('API server is unreachable. Start @agency/api on port 4000.');
    } finally {
      setSubmitting(false);
    }
  };

  const projectedPipelineLift = Math.round(monthlyAdSpend * 3.4);
  const hoursSavedMonthly = Math.round(45 + monthlyAdSpend / 600);

  return (
    <div className="container-page" style={{ display: 'flex', flexDirection: 'column', gap: 44 }}>
      {/* January 1, 2027 Grand Launch Banner */}
      <section
        className="panel"
        style={{
          background: 'linear-gradient(135deg, #0D1E35 0%, #142C4B 55%, #2B5DA4 100%)',
          color: '#FFFFFF',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 16,
          padding: '18px 24px',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span className="badge" style={{ background: 'rgba(255,255,255,0.16)', color: '#fff', width: 'fit-content' }}>
            <Sparkles size={13} /> GRAND GLOBAL LAUNCH • JANUARY 1, 2027
          </span>
          <strong style={{ fontSize: 18 }}>
            2027 Edition Live: 24 Monthly & One-Time Plans • 55 AI Agents • QR & Multi-Gateway Payments • Auto Letters & Salary Slips
          </strong>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <Link href="/pricing" className="btn btn-primary" style={{ fontSize: 13 }}>
            Explore 2027 Launch Plans <ArrowRight size={14} />
          </Link>
          <Link href="/templates" className="btn btn-outline" style={{ background: '#fff', fontSize: 13 }}>
            2027 Launch Posters
          </Link>
        </div>
      </section>

      {/* Dynamic Dashboard-Managed Promo Banners (20% / 10% OFF) */}
      {banners.length > 0 && (
        <section className="grid-responsive grid-responsive-2">
          {banners.map((b) => (
            <div
              key={b.id}
              className="panel"
              style={{
                background: 'linear-gradient(135deg, #142C4B 0%, #24508F 100%)',
                color: '#fff',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <span className="badge" style={{ background: 'rgba(255,255,255,0.18)', color: '#fff', width: 'fit-content' }}>
                {b.badge}
              </span>
              <h2 style={{ margin: 0, fontSize: 19 }}>{b.title}</h2>
              <p style={{ margin: 0, fontSize: 13, color: 'rgba(255,255,255,0.85)' }}>{b.subtitle}</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 4 }}>
                <Link href={b.ctaHref} className="btn btn-primary" style={{ fontSize: 12.5, padding: '7px 14px' }}>
                  {b.ctaText} <ArrowRight size={14} />
                </Link>
                {b.discountCode && (
                  <span className="badge badge-success mono">CODE: {b.discountCode}</span>
                )}
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Proof-First Enterprise Hero */}
      <section
        style={{
          background: 'linear-gradient(135deg, #FFFFFF 0%, #EAF1FA 100%)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-hero)',
          padding: '36px 28px',
          display: 'grid',
          gap: 32,
          alignItems: 'center',
        }}
        className="grid-responsive-2"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <span className="badge" style={{ width: 'fit-content' }}>
            <Sparkles size={13} /> Launching January 1, 2027 • Growth + Full-Stack Tech + AI
          </span>
          <h1
            style={{
              margin: 0,
              fontSize: 'clamp(28px, 4vw, 44px)',
              lineHeight: 1.13,
              color: 'var(--color-navy)',
              letterSpacing: '-0.02em',
            }}
          >
            Scale Revenue Globally With Your Own AI-Powered Agency OS
          </h1>
          <p style={{ margin: 0, fontSize: 16, lineHeight: 1.6, color: 'var(--color-muted)' }}>
            Combining the conversion power of world-leading performance agencies with full-stack
            Next.js/Mobile engineering and a 55-agent AI workforce—controlled by human strategy and
            1-ID-1-Session multi-tenant security.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <Link href="/pricing" className="btn btn-primary">
              View All 24 Plans (Monthly + One-Time) <ArrowRight size={16} />
            </Link>
            <Link href="/templates" className="btn btn-outline">
              <LayoutTemplate size={15} /> 2027 Banners & Posters
            </Link>
            <Link href="/consultation" className="btn btn-outline">
              <Calendar size={15} /> Book Briefing
            </Link>
          </div>
        </div>

        <div style={{ borderRadius: 16, overflow: 'hidden', border: '1px solid var(--color-border)', background: '#fff', boxShadow: '0 14px 36px rgba(20, 44, 75, 0.12)' }}>
          <img
            src="/images/launch-2027-hero.jpg"
            alt="Global Agency OS January 1 2027 Launch Command Center"
            style={{ width: '100%', height: 'auto', display: 'block' }}
          />
        </div>
      </section>

      {/* Enterprise Trust & Recognition Bar */}
      <section className="panel" style={{ padding: '20px 24px' }}>
        <div className="grid-responsive grid-responsive-2 grid-responsive-4" style={{ textAlign: 'center' }}>
          {TRUST_METRICS.map((m) => (
            <div key={m.label} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span className="tabular-nums" style={{ fontSize: 28, fontWeight: 800, color: 'var(--color-navy)' }}>
                {m.value}
              </span>
              <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-muted)' }}>{m.label}</span>
            </div>
          ))}
        </div>
        {autoScores && (
          <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid var(--color-border)', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 10, fontSize: 12 }}>
            <span className="badge badge-success">24/7 Autonomous Self-SEO: {autoScores.seoScore}/100</span>
            <span className="badge">AIO / AEO Answer Engine: {autoScores.aioScore}/100</span>
            <span className="badge">GEO Generative Search: {autoScores.geoScore}/100</span>
            <Link href="/funnel" className="badge" style={{ textDecoration: 'none' }}>2027 4-Stage Funnel: Active →</Link>
          </div>
        )}
      </section>

      {/* Auto Up & Down 2027 Cinematic Marketing Banner & Template Slider */}
      <LaunchShowcaseSlider />

      {/* Cinematic Client & Manager Marketing Collaboration Section */}
      <section
        className="panel"
        style={{
          display: 'grid',
          gap: 28,
          alignItems: 'center',
          background: '#FFFFFF',
        }}
      >
        <div className="grid-responsive grid-responsive-2" style={{ alignItems: 'center', gap: 28 }}>
          <div style={{ borderRadius: 16, overflow: 'hidden', border: '1px solid var(--color-border)' }}>
            <img
              src="/images/customer-success-real.jpg"
              alt="Client and Account Manager celebrating campaign ROI in executive boardroom"
              style={{ width: '100%', height: 'auto', display: 'block' }}
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <span className="badge" style={{ width: 'fit-content' }}>
              <Users size={13} /> Dedicated Manager + Client Transparency
            </span>
            <h2 style={{ margin: 0, fontSize: 26, color: 'var(--color-navy)', lineHeight: 1.2 }}>
              Human Strategy Meets Real-Time Marketing Accountability
            </h2>
            <p style={{ margin: 0, fontSize: 14, color: 'var(--color-muted)', lineHeight: 1.6 }}>
              Every client works directly with a dedicated Account Manager inside a private,
              tenant-isolated workspace. Review competitor ad hooks, approve creative sprints,
              and track every rupee or dollar of media spend separately from agency fees.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <Link href="/portal" className="btn btn-navy">
                Open Client Portal
              </Link>
              <Link href="/portfolio" className="btn btn-outline">
                <Award size={15} /> View Case Studies
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Executive Founder & CEO Spotlight */}
      <section
        className="panel"
        style={{
          background: 'linear-gradient(135deg, #FFFDF9 0%, #FFFFFF 60%, #F5F1E8 100%)',
          border: '1px solid #E5DEC9',
        }}
      >
        <div className="grid-responsive grid-responsive-2" style={{ alignItems: 'center', gap: 28 }}>
          <div style={{ borderRadius: 16, overflow: 'hidden', border: '2px solid #DFCFA8' }}>
            <img
              src="/images/founder-vikash-kumar.jpg"
              alt="Vikash Kumar — Founder, Director & CEO of Nexora Global OS"
              style={{ width: '100%', maxHeight: 360, objectFit: 'cover', objectPosition: 'top center', display: 'block' }}
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <span className="badge" style={{ width: 'fit-content', background: '#FAF5E8', color: '#8C6B2D' }}>
              FOUNDER, DIRECTOR &amp; CHIEF EXECUTIVE OFFICER
            </span>
            <h2 style={{ margin: 0, fontSize: 28, color: '#071B34' }}>Vikash Kumar</h2>
            <p style={{ margin: 0, fontSize: 14.5, color: 'var(--color-text)', lineHeight: 1.65 }}>
              “Building a Smarter Digital World with AI &amp; Innovation.” Vikash Kumar leads Nexora Global OS in uniting artificial intelligence, digital marketing, technology, and business automation into an integrated global ecosystem.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <Link href="/founder" className="btn btn-navy">
                Read Founder Profile &amp; Vision <ArrowRight size={15} />
              </Link>
              <Link href="/leadership" className="btn btn-outline">
                Corporate Leadership
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Proprietary Marketing Command Center Banner */}
      <section
        style={{
          borderRadius: 20,
          overflow: 'hidden',
          border: '1px solid var(--color-border)',
          background: '#142C4B',
          color: '#FFFFFF',
          padding: '28px 24px',
          display: 'grid',
          gap: 24,
        }}
      >
        <div className="grid-responsive grid-responsive-2" style={{ alignItems: 'center', gap: 24 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <span className="badge" style={{ width: 'fit-content', background: 'rgba(255,255,255,0.14)', color: '#FFFFFF' }}>
              Proprietary Tech Moat • WF-03 + AG-024..029
            </span>
            <h2 style={{ margin: 0, fontSize: 24 }}>
              Competitor Ads Intelligence & Closed-Loop Attribution
            </h2>
            <p style={{ margin: 0, fontSize: 14, color: '#D3E1F4', lineHeight: 1.6 }}>
              Our AI monitors public Google & Meta Ad Libraries, extracts winning hooks, offers,
              and CTAs, scores business fit, and routes campaign drafts through mandatory human +
              client approval gates.
            </p>
            <div>
              <Link href="/ai" className="btn btn-primary">
                Launch AI Workforce Console <ArrowRight size={15} />
              </Link>
            </div>
          </div>
          <img
            src="/images/marketing-command-banner.svg"
            alt="Marketing Command Center Analytics"
            style={{ width: '100%', height: 'auto', borderRadius: 14, display: 'block' }}
          />
        </div>
      </section>

      {/* Flagship ₹89,999 INR Pricing & Packages */}
      <section>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <span className="badge">Transparent Global & India Engagement Tiers</span>
          <h2 style={{ margin: '10px 0 6px', fontSize: 26, color: 'var(--color-navy)' }}>
            Enterprise-Grade Growth & Tech Packages
          </h2>
          <p style={{ margin: 0, fontSize: 14, color: 'var(--color-muted)' }}>
            Built for high-growth Indian & international brands with multi-currency billing (INR, USD, AED, GBP, EUR).
          </p>
        </div>
        <div className="grid-responsive grid-responsive-3">
          {PRICING_TIERS.map((tier) => (
            <div
              key={tier.name}
              className="panel"
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
                border: tier.featured ? '2px solid var(--color-primary)' : '1px solid var(--color-border)',
                background: tier.featured ? 'linear-gradient(180deg, #FFFFFF 0%, #EAF1FA 100%)' : '#FFFFFF',
                boxShadow: tier.featured ? '0 16px 36px rgba(53, 111, 193, 0.12)' : 'none',
              }}
            >
              <span className={`badge ${tier.featured ? 'badge-success' : ''}`} style={{ width: 'fit-content' }}>
                {tier.badge}
              </span>
              <h3 style={{ margin: 0, fontSize: 19, color: 'var(--color-navy)' }}>{tier.name}</h3>
              <div>
                <span className="tabular-nums" style={{ fontSize: 32, fontWeight: 800, color: 'var(--color-navy)' }}>
                  {tier.priceInr}
                </span>
                <span style={{ fontSize: 13, color: 'var(--color-muted)', marginLeft: 8 }}>
                  ({tier.priceUsd})
                </span>
              </div>
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: 'var(--color-text)', display: 'flex', flexDirection: 'column', gap: 8 }}>
                {tier.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              <Link
                href="/pricing"
                className={`btn ${tier.featured ? 'btn-primary' : 'btn-outline'}`}
                style={{ marginTop: 'auto' }}
              >
                Select {tier.name} <ArrowRight size={15} />
              </Link>
            </div>
          ))}
        </div>
        <div
          className="card"
          style={{
            marginTop: 18,
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            background: 'var(--color-soft-blue)',
            borderColor: 'var(--color-primary)',
          }}
        >
          <div>
            <strong style={{ color: 'var(--color-navy)', fontSize: 15 }}>
              Explore All 16 A-to-Z Monthly & One-Time Plans + Zero-Touch Autopilot
            </strong>
            <div style={{ fontSize: 13, color: 'var(--color-muted)', marginTop: 2 }}>
              SEO, Reels Studio, Paid Ads Spy, Websites, Shopify, Custom SaaS, iOS/Android Apps & Automated Certificates.
            </div>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <Link href="/pricing" className="btn btn-primary" style={{ fontSize: 13 }}>
              View All Monthly & One-Time Plans <ArrowRight size={14} />
            </Link>
            <Link href="/documents" className="btn btn-outline" style={{ fontSize: 13, background: '#fff' }}>
              <Award size={14} /> Letters & Certificate Studio
            </Link>
          </div>
        </div>
      </section>

      {/* Multi-Step Proposal Funnel + Interactive ROI Estimator */}
      <section className="grid-responsive grid-responsive-2" style={{ alignItems: 'start' }}>
        <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <span className="badge" style={{ width: 'fit-content' }}>
            <TrendingUp size={13} /> Interactive AI ROI Estimator
          </span>
          <h2 style={{ margin: 0, fontSize: 22, color: 'var(--color-navy)' }}>
            Estimate Your Monthly Growth & Automation Lift
          </h2>
          <label style={{ fontSize: 13, fontWeight: 700, color: 'var(--color-navy)' }}>
            Monthly Media & Growth Budget: <span className="tabular-nums">${monthlyAdSpend.toLocaleString()}</span>
          </label>
          <input
            type="range"
            min={2500}
            max={100000}
            step={2500}
            value={monthlyAdSpend}
            onChange={(e) => setMonthlyAdSpend(Number(e.target.value))}
            style={{ width: '100%', accentColor: 'var(--color-primary)' }}
          />
          <div className="grid-responsive grid-responsive-2">
            <div className="card">
              <div style={{ fontSize: 12, color: 'var(--color-muted)' }}>Projected Pipeline Value</div>
              <div className="tabular-nums" style={{ fontSize: 24, fontWeight: 800, color: 'var(--color-primary)', marginTop: 4 }}>
                ${projectedPipelineLift.toLocaleString()}/mo
              </div>
            </div>
            <div className="card">
              <div style={{ fontSize: 12, color: 'var(--color-muted)' }}>Team Hours Saved</div>
              <div className="tabular-nums" style={{ fontSize: 24, fontWeight: 800, color: 'var(--color-success)', marginTop: 4 }}>
                {hoursSavedMonthly} hrs/mo
              </div>
            </div>
          </div>
        </div>

        {/* 2-Step High-Converting Proposal Funnel */}
        <div className="panel" style={{ boxShadow: '0 12px 32px rgba(20, 44, 75, 0.06)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <h2 style={{ margin: 0, fontSize: 18, color: 'var(--color-navy)' }}>
              Get a Free Growth Proposal
            </h2>
            <span className="badge">Step {funnelStep} of 2</span>
          </div>

          {createdLead ? (
            <div
              style={{
                background: '#e6f4ea',
                border: '1px solid #b7dfc1',
                borderRadius: 12,
                padding: 16,
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, color: '#0d652d' }}>
                <CheckCircle2 size={18} /> Lead Captured & AI-Qualified ({createdLead.aiQualificationScore}/100)
              </div>
              <p style={{ margin: 0, fontSize: 13, color: '#1e4620' }}>{createdLead.aiSummary}</p>
              <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
                <Link href="/admin" className="btn btn-navy" style={{ padding: '7px 12px', fontSize: 12 }}>
                  View in Admin CRM
                </Link>
                <button
                  type="button"
                  className="btn btn-outline"
                  style={{ padding: '7px 12px', fontSize: 12 }}
                  onClick={() => {
                    setCreatedLead(null);
                    setFunnelStep(1);
                  }}
                >
                  New Request
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {funnelStep === 1 ? (
                <>
                  <label style={{ fontSize: 12, fontWeight: 600 }}>1. Select Your Primary Goal / Package</label>
                  <select
                    className="select"
                    value={form.serviceInterest}
                    onChange={(e) => setForm({ ...form, serviceInterest: e.target.value })}
                  >
                    <option value="Flagship AI Growth OS (₹89,999/mo)">Flagship AI Growth OS (₹89,999/mo)</option>
                    {services.map((s) => (
                      <option key={s.id} value={s.name}>
                        {s.categoryLabel}: {s.name}
                      </option>
                    ))}
                  </select>
                  <label style={{ fontSize: 12, fontWeight: 600 }}>2. Target Market & Currency</label>
                  <select
                    className="select"
                    value={form.country}
                    onChange={(e) => setForm({ ...form, country: e.target.value })}
                  >
                    <option value="IN">India (INR)</option>
                    <option value="US">United States (USD)</option>
                    <option value="UK">United Kingdom (GBP)</option>
                    <option value="EU">European Union (EUR)</option>
                    <option value="UAE">United Arab Emirates (AED)</option>
                  </select>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setFunnelStep(2)}
                  >
                    Continue to Step 2 <ArrowRight size={15} />
                  </button>
                </>
              ) : (
                <>
                  <div className="grid-responsive grid-responsive-2">
                    <input
                      className="input"
                      placeholder="Full Name"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                    <input
                      className="input"
                      type="email"
                      placeholder="Work Email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                  </div>
                  <input
                    className="input"
                    placeholder="Company / Brand Name"
                    required
                    value={form.company}
                    onChange={(e) => setForm({ ...form, company: e.target.value })}
                  />
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--color-muted)' }}>
                    <input
                      type="checkbox"
                      checked={form.consentMarketing}
                      onChange={(e) => setForm({ ...form, consentMarketing: e.target.checked })}
                      required
                    />
                    I consent to processing my inquiry under applicable privacy policies (GDPR / DPDP / CCPA).
                  </label>
                  {errorMsg && <p style={{ margin: 0, fontSize: 13, color: 'var(--color-danger)' }}>{errorMsg}</p>}
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button type="button" className="btn btn-outline" onClick={() => setFunnelStep(1)}>
                      Back
                    </button>
                    <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={submitting}>
                      {submitting ? 'Qualifying...' : 'Get My Proposal'}
                    </button>
                  </div>
                </>
              )}
            </form>
          )}
        </div>
      </section>

      {/* 4-Pillar Ecosystem with Custom Banners */}
      <section>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 8 }}>
          <h2 style={{ margin: 0, fontSize: 22, color: 'var(--color-navy)' }}>
            Complete Business Ecosystem (Web + Mobile + AI)
          </h2>
          <span className="badge"><Smartphone size={13} /> Includes iOS & Android Expo App</span>
        </div>
        <div className="grid-responsive grid-responsive-2 grid-responsive-4">
          {PILLARS.map((p) => {
            const Icon = p.icon;
            return (
              <div key={p.title} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <img
                  src={p.image}
                  alt={p.title}
                  style={{ width: '100%', height: 130, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--color-border)' }}
                />
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Icon size={18} color="var(--color-primary)" />
                  <h3 style={{ margin: 0, fontSize: 15, color: 'var(--color-navy)' }}>{p.title}</h3>
                </div>
                <p style={{ margin: 0, fontSize: 13, lineHeight: 1.5, color: 'var(--color-muted)' }}>
                  {p.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
