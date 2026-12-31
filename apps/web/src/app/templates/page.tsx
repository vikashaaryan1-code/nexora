'use client';

import Link from 'next/link';
import React, { useState } from 'react';
import { Bot, CheckCircle2, LayoutTemplate, Megaphone, Sparkles } from 'lucide-react';
import { LaunchShowcaseSlider } from '../../components/LaunchShowcaseSlider';

interface TemplateItem {
  id: string;
  category: 'Jan 1 2027 Launch' | 'Ad Creative' | 'Landing Page' | 'Proposal' | 'Social Carousel';
  title: string;
  targetAudience: string;
  agentId: string;
  bannerImage: string;
  metricsLift: string;
  description: string;
}

const TEMPLATES: TemplateItem[] = [
  {
    id: 'tpl-launch-2027-1',
    category: 'Jan 1 2027 Launch',
    title: 'January 1, 2027 Grand Launch — Global AI Agency OS Poster',
    targetAudience: 'Founders, Enterprise CMOs & Global D2C Brands',
    agentId: 'AG-025 Ad Creative Analyzer',
    bannerImage: '/images/launch-2027-hero.jpg',
    metricsLift: 'Jan 1, 2027 Edition',
    description: 'Cinematic architectural command center poster announcing the January 1, 2027 Global AI Growth & Tech Agency OS launch.',
  },
  {
    id: 'tpl-launch-2027-2',
    category: 'Jan 1 2027 Launch',
    title: '2027 Social Media & Reels Growth Studio Banner',
    targetAudience: 'D2C, Creators, Hospitality & E-Commerce Brands',
    agentId: 'AG-021 Social Copywriter',
    bannerImage: '/images/social-media-studio.jpg',
    metricsLift: '+3.8x Reach Lift',
    description: 'Editorial studio poster showcasing omnichannel Reels, Meta/Google Ads, and AI-powered social publishing for 2027.',
  },
  {
    id: 'tpl-ad-1',
    category: 'Ad Creative',
    title: 'Problem-Agitation + Clinical Proof Meta Ad Banner',
    targetAudience: 'D2C Beauty, Health & Wellness Brands',
    agentId: 'AG-025 Ad Creative Analyzer',
    bannerImage: '/images/customer-success-real.jpg',
    metricsLift: '+3.1x ROAS Avg',
    description: 'High-contrast editorial frame with verified client proof, 2.5s hook callout, and quiz funnel CTA.',
  },
  {
    id: 'tpl-lp-1',
    category: 'Landing Page',
    title: 'Proof-First Enterprise Web & Mobile App Showcase',
    targetAudience: 'B2B SaaS, FinTech & Enterprise Tech',
    agentId: 'AG-036 UI/UX Designer',
    bannerImage: '/images/web-mobile-studio.jpg',
    metricsLift: '4.8% Lead Conv.',
    description: 'Photorealistic dual-display tech studio hero with interactive ROI preview, Bento capability grid, and compliance trust strip.',
  },
  {
    id: 'tpl-prop-1',
    category: 'Proposal',
    title: 'International Multi-Currency Retainer Proposal Deck',
    targetAudience: 'Global Agency Clients (USD / EUR / GBP / AED / INR)',
    agentId: 'AG-012 Proposal Generator',
    bannerImage: '/images/customer-success-real.jpg',
    metricsLift: '68% Close Rate',
    description: 'Versioned commercial scope separating client media pass-through budget from agency fee with tax breakdown.',
  },
  {
    id: 'tpl-soc-1',
    category: 'Social Carousel',
    title: 'LinkedIn & Instagram 5-Slide Authority Framework',
    targetAudience: 'Founders, Consultants & B2B Growth Teams',
    agentId: 'AG-021 Social Copywriter',
    bannerImage: '/images/social-media-studio.jpg',
    metricsLift: '2.4x Engagement',
    description: 'Minimalist Swiss typography slides structured as Hook -> Problem -> Architecture -> Proof -> Consultation CTA.',
  },
];

export default function TemplatesPage() {
  const [filter, setFilter] = useState<string>('All');
  const [selected, setSelected] = useState<TemplateItem | null>(null);

  const visible =
    filter === 'All' ? TEMPLATES : TEMPLATES.filter((t) => t.category === filter);

  return (
    <div className="container-page" style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
        <div>
          <span className="badge"><Sparkles size={13} /> Services & Customer Templates</span>
          <h1 style={{ margin: '8px 0 6px', fontSize: 28, color: 'var(--color-navy)' }}>
            Enterprise Campaign Banners & Reusable Templates
          </h1>
          <p style={{ margin: 0, fontSize: 14, color: 'var(--color-muted)' }}>
            Pre-engineered conversion templates powered by our 55-agent AI workforce with mandatory brand & human QA gates.
          </p>
        </div>
        <Link href="/ai" className="btn btn-primary">
          <Bot size={16} /> Open AI Workforce Console
        </Link>
      </div>

      {/* Category Filter */}
      <LaunchShowcaseSlider compact />
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {['All', 'Jan 1 2027 Launch', 'Ad Creative', 'Landing Page', 'Proposal', 'Social Carousel'].map((cat) => (
          <button
            key={cat}
            type="button"
            className={`btn ${filter === cat ? 'btn-navy' : 'btn-outline'}`}
            style={{ padding: '7px 14px', fontSize: 13 }}
            onClick={() => setFilter(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Template Grid */}
      <div className="grid-responsive grid-responsive-2">
        {visible.map((tpl) => (
          <div key={tpl.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ borderRadius: 12, overflow: 'hidden', border: '1px solid var(--color-border)', background: 'var(--color-canvas)' }}>
              <img
                src={tpl.bannerImage}
                alt={tpl.title}
                style={{ width: '100%', height: 220, objectFit: 'cover', display: 'block' }}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <span className="badge"><LayoutTemplate size={12} /> {tpl.category}</span>
              <span className="badge badge-success">{tpl.metricsLift}</span>
            </div>
            <h2 style={{ margin: 0, fontSize: 17, color: 'var(--color-navy)' }}>{tpl.title}</h2>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--color-muted)', lineHeight: 1.5 }}>
              {tpl.description}
            </p>
            <div style={{ fontSize: 12, color: 'var(--color-navy)' }}>
              <strong>Target:</strong> {tpl.targetAudience} • <strong>Agent:</strong> <span className="mono">{tpl.agentId}</span>
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
              <button
                type="button"
                className="btn btn-primary"
                style={{ fontSize: 13 }}
                onClick={() => setSelected(tpl)}
              >
                <Megaphone size={14} /> Preview & Launch
              </button>
              <Link href="/services" className="btn btn-outline" style={{ fontSize: 13 }}>
                Get Custom Quote
              </Link>
            </div>
          </div>
        ))}
      </div>

      {selected && (
        <div className="panel" style={{ background: 'var(--color-soft-blue)', borderColor: 'var(--color-primary)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, color: 'var(--color-navy)' }}>
              <CheckCircle2 size={18} color="var(--color-success)" /> Template Ready: {selected.title}
            </div>
            <Link href="/ai" className="btn btn-navy" style={{ padding: '7px 14px', fontSize: 12 }}>
              Dispatch via {selected.agentId}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
