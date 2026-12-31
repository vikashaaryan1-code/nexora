'use client';

import Link from 'next/link';
import React from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';

interface BannerCard {
  id: string;
  tag: string;
  title: string;
  metric: string;
  image: string;
  href: string;
}

const LEFT_COLUMN_CARDS: BannerCard[] = [
  {
    id: 'b-1',
    tag: 'JAN 1, 2027 LAUNCH',
    title: 'Global AI Agency OS — Command Center',
    metric: '55 AI Agents • 24/7 Automation',
    image: '/images/launch-2027-hero.jpg',
    href: '/pricing',
  },
  {
    id: 'b-2',
    tag: 'SOCIAL & REELS 2027',
    title: 'Omnichannel Reels, Meta & LinkedIn Growth',
    metric: '+3.8x Organic & Paid Reach',
    image: '/images/social-media-studio.jpg',
    href: '/templates',
  },
  {
    id: 'b-3',
    tag: 'WEB & MOBILE FACTORY',
    title: 'Next.js SaaS, Shopify & iOS/Android Apps',
    metric: '28-Day Rapid MVP Delivery',
    image: '/images/web-mobile-studio.jpg',
    href: '/services',
  },
];

const RIGHT_COLUMN_CARDS: BannerCard[] = [
  {
    id: 'b-4',
    tag: 'VERIFIED ROI',
    title: '7:1 Avg Client ROAS & Closed-Loop Attribution',
    metric: 'Transparent Ad Spend vs Fee',
    image: '/images/customer-success-real.jpg',
    href: '/portfolio',
  },
  {
    id: 'b-5',
    tag: 'AUTO CERTIFICATES & GST',
    title: 'Offer Letters, Salary Slips & Tax Invoices',
    metric: '1-Click PDF & Cryptographic Verify',
    image: '/images/launch-2027-hero.jpg',
    href: '/documents',
  },
  {
    id: 'b-6',
    tag: 'PPT & TRAINING KIT',
    title: 'Interactive 2027 Pitch Deck & PDF Manual',
    metric: 'Animated Slides + Full SOPs',
    image: '/images/web-mobile-studio.jpg',
    href: '/training',
  },
];

export function LaunchShowcaseSlider({ compact = false }: { compact?: boolean }) {
  const height = compact ? 320 : 420;

  return (
    <section
      className="panel no-print"
      style={{
        background: 'linear-gradient(135deg, #0E1F38 0%, #142C4B 55%, #1E4478 100%)',
        color: '#FFFFFF',
        border: '1px solid rgba(255,255,255,0.12)',
        display: 'grid',
        gap: 24,
        alignItems: 'center',
      }}
    >
      <div className="grid-responsive grid-responsive-2" style={{ alignItems: 'center', gap: 24 }}>
        {/* Left Copy */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <span
            className="badge"
            style={{ background: 'rgba(255,255,255,0.14)', color: '#fff', width: 'fit-content' }}
          >
            <Sparkles size={13} /> JANUARY 1, 2027 • CINEMATIC MARKETING SHOWCASE
          </span>
          <h2 style={{ margin: 0, fontSize: compact ? 22 : 28, lineHeight: 1.2 }}>
            World-Class Marketing Banners, Templates & Live Automation Engine
          </h2>
          <p style={{ margin: 0, fontSize: 14, color: 'rgba(255,255,255,0.82)', lineHeight: 1.6 }}>
            Auto-scrolling 2027 campaign posters, social creatives, full-stack web & mobile showcases, and statutory GST/HR document templates—hover any column to pause & explore.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <Link href="/pricing" className="btn btn-primary" style={{ fontSize: 13 }}>
              Explore 24 Plans (Monthly + One-Time) <ArrowRight size={14} />
            </Link>
            <Link href="/training" className="btn btn-outline" style={{ background: '#fff', fontSize: 13 }}>
              Open 2027 PPT & PDF Training Kit
            </Link>
          </div>
        </div>

        {/* Right Dual Auto Up-Down Vertical Slider */}
        <div
          className="marquee-viewport"
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 12,
            height,
            overflow: 'hidden',
            position: 'relative',
            borderRadius: 14,
          }}
        >
          {/* Column 1: Auto Scroll UP */}
          <div style={{ overflow: 'hidden', height: '100%' }}>
            <div className="marquee-track-up" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[...LEFT_COLUMN_CARDS, ...LEFT_COLUMN_CARDS].map((card, idx) => (
                <Link
                  key={`${card.id}-${idx}`}
                  href={card.href}
                  style={{
                    display: 'block',
                    background: 'rgba(255,255,255,0.08)',
                    border: '1px solid rgba(255,255,255,0.16)',
                    borderRadius: 12,
                    overflow: 'hidden',
                    textDecoration: 'none',
                    color: '#fff',
                  }}
                >
                  <img
                    src={card.image}
                    alt={card.title}
                    style={{ width: '100%', height: 110, objectFit: 'cover', display: 'block' }}
                  />
                  <div style={{ padding: 10 }}>
                    <div style={{ fontSize: 10, fontWeight: 800, color: '#93C5FD' }}>{card.tag}</div>
                    <div style={{ fontSize: 12.5, fontWeight: 700, marginTop: 2 }}>{card.title}</div>
                    <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.75)', marginTop: 3 }}>{card.metric}</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Column 2: Auto Scroll DOWN */}
          <div style={{ overflow: 'hidden', height: '100%' }}>
            <div className="marquee-track-down" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[...RIGHT_COLUMN_CARDS, ...RIGHT_COLUMN_CARDS].map((card, idx) => (
                <Link
                  key={`${card.id}-${idx}`}
                  href={card.href}
                  style={{
                    display: 'block',
                    background: 'rgba(255,255,255,0.08)',
                    border: '1px solid rgba(255,255,255,0.16)',
                    borderRadius: 12,
                    overflow: 'hidden',
                    textDecoration: 'none',
                    color: '#fff',
                  }}
                >
                  <img
                    src={card.image}
                    alt={card.title}
                    style={{ width: '100%', height: 110, objectFit: 'cover', display: 'block' }}
                  />
                  <div style={{ padding: 10 }}>
                    <div style={{ fontSize: 10, fontWeight: 800, color: '#86EFAC' }}>{card.tag}</div>
                    <div style={{ fontSize: 12.5, fontWeight: 700, marginTop: 2 }}>{card.title}</div>
                    <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.75)', marginTop: 3 }}>{card.metric}</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
