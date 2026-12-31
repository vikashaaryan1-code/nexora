'use client';

import Link from 'next/link';
import React, { useState } from 'react';
import { ArrowUpRight, Award } from 'lucide-react';
import { LaunchShowcaseSlider } from '../../components/LaunchShowcaseSlider';

const CASE_STUDIES = [
  {
    id: 'cs-1',
    industry: 'E-commerce',
    client: 'Aurora Lux Skincare (US & UK)',
    title: 'Global Shopify + AI Competitor Ad Intelligence Engine',
    metric: '+214% Qualified Revenue',
    secondary: '3.4x ROAS • 18-Day Launch',
    banner: '/images/social-media-studio.jpg',
    summary: 'Unified multi-currency Shopify storefront with WF-03 Competitor Ad Intelligence and human-approved Meta/Google creative sprints.',
  },
  {
    id: 'cs-2',
    industry: 'FinTech & SaaS',
    client: 'Nordic FinTech (EU)',
    title: 'GDPR-Isolated Client Portal & Multi-Tenant SaaS Architecture',
    metric: '99.98% Uptime • 0 RLS Leaks',
    secondary: 'SOC2-Ready Audit Trail',
    banner: '/images/web-mobile-studio.jpg',
    summary: 'Engineered Next.js + Express + PostgreSQL RLS platform with automated QA, staging gates, and zero cross-tenant exposure.',
  },
  {
    id: 'cs-3',
    industry: 'Real Estate',
    client: 'Oasis Luxury Realty (UAE)',
    title: 'Bilingual EN/AR Lead Funnel & Automated Proposal OS',
    metric: '42% Faster Lead-to-Close',
    secondary: 'AED 4.5M Pipeline Generated',
    banner: '/images/customer-success-real.jpg',
    summary: 'Deployed AI Lead Qualifier (AG-008) + Proposal Generator (AG-012) with AED VAT compliance and executive attribution.',
  },
];

export default function PortfolioPage() {
  const [industry, setIndustry] = useState('All');
  const filtered =
    industry === 'All' ? CASE_STUDIES : CASE_STUDIES.filter((c) => c.industry === industry);

  return (
    <div className="container-page" style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <div>
        <span className="badge"><Award size={13} /> Verified Client Outcomes</span>
        <h1 style={{ margin: '8px 0 6px', fontSize: 28, color: 'var(--color-navy)' }}>
          Portfolio & Enterprise Case Studies
        </h1>
        <p style={{ margin: 0, fontSize: 14, color: 'var(--color-muted)' }}>
          PUB-05: Real delivery metrics across Growth Marketing, Full-Stack Software, and AI Automation.
        </p>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {['All', 'E-commerce', 'FinTech & SaaS', 'Real Estate'].map((ind) => (
          <button
            key={ind}
            type="button"
            className={`btn ${industry === ind ? 'btn-navy' : 'btn-outline'}`}
            style={{ padding: '7px 14px', fontSize: 13 }}
            onClick={() => setIndustry(ind)}
          >
            {ind}
          </button>
        ))}
      </div>

      <div className="grid-responsive grid-responsive-3">
        {filtered.map((cs) => (
          <div key={cs.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <img
              src={cs.banner}
              alt={cs.title}
              style={{ width: '100%', height: 180, objectFit: 'cover', borderRadius: 10, border: '1px solid var(--color-border)' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="badge">{cs.industry}</span>
              <span className="badge badge-success">{cs.metric}</span>
            </div>
            <div style={{ fontSize: 12, color: 'var(--color-muted)', fontWeight: 600 }}>{cs.client}</div>
            <h2 style={{ margin: 0, fontSize: 16, color: 'var(--color-navy)' }}>{cs.title}</h2>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--color-muted)', lineHeight: 1.5 }}>{cs.summary}</p>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-primary)', marginTop: 'auto' }}>
              {cs.secondary}
            </div>
            <Link href="/consultation" className="btn btn-outline" style={{ fontSize: 13 }}>
              Book Similar Build <ArrowUpRight size={14} />
            </Link>
          </div>
        ))}
      </div>

      <LaunchShowcaseSlider compact />
    </div>
  );
}
