'use client';

import Link from 'next/link';
import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Bot,
  Briefcase,
  Check,
  Compass,
  Copy,
  Globe2,
  Layers,
  Mail,
  MapPin,
  Share2,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { apiFetch } from '../lib/api';

interface FounderData {
  name: string;
  designation: string;
  company: string;
  portraitUrl: string;
  linkedinUrl: string;
  email: string;
  officeAddress: string;
  introduction: string;
  about: string[];
  visionHeadline: string;
  visionDescription: string;
  missionAndPhilosophy: string[];
  founderMessage: string[];
  businessStrategy: string;
  aiAutomationVision: string;
  internationalExpansion: string;
  milestones: Array<{ period: string; title: string; detail: string }>;
}

const DEFAULT_FOUNDER: FounderData = {
  name: 'Vikash Kumar',
  designation: 'Founder | Director | Chief Executive Officer (CEO)',
  company: 'Nexora Global OS',
  portraitUrl: '/images/founder-vikash-kumar.jpg',
  linkedinUrl: '',
  email: 'info@nexus.akuldravin.com',
  officeAddress: 'F1-01, Sector 15, Noida, Uttar Pradesh, India - 201301',
  introduction:
    'Vikash Kumar is the Founder, Director and Chief Executive Officer of Nexora Global OS, an AI-driven digital transformation and marketing organization focused on helping businesses build, grow and scale in the modern digital economy.',
  about: [
    'Vikash Kumar is the Founder, Director and Chief Executive Officer of Nexora Global OS, an AI-driven digital transformation and marketing organization focused on helping businesses build, grow and scale in the modern digital economy.',
    'With a vision to bring together artificial intelligence, digital marketing, technology and business automation, he is building an integrated ecosystem designed to simplify business operations and accelerate sustainable growth.',
    'His leadership philosophy focuses on innovation, intelligent automation, customer success, transparency and long-term business relationships.',
  ],
  visionHeadline: 'Building a Smarter Digital World with AI & Innovation.',
  visionDescription:
    'Our vision is to empower businesses with intelligent digital solutions, advanced automation and innovative technology that create measurable business value and sustainable growth.',
  missionAndPhilosophy: [
    'Innovation & Intelligent Automation: Replacing fragmented manual operations with unified, human-governed AI workflows.',
    'Customer Success & Transparency: Clear pricing, separate media spend accountability, and measurable business outcomes.',
    'Long-Term Relationships: Building enduring international partnerships anchored in quality, security, and regulatory compliance.',
  ],
  founderMessage: [
    'At Nexora Global OS, we believe that the future of business belongs to organizations that embrace innovation, technology and intelligent automation.',
    'Our mission is to make advanced digital capabilities accessible to businesses, helping them transform ideas into opportunities and opportunities into sustainable success.',
    'We are committed to building meaningful partnerships, delivering quality-driven solutions and creating long-term value for our clients worldwide.',
  ],
  businessStrategy:
    'Nexora Global OS combines performance digital marketing, full-stack web and mobile engineering, and modular enterprise automation under one multi-tenant architecture—enabling startups and enterprises to launch, market, and govern operations seamlessly.',
  aiAutomationVision:
    'AI at Nexora Global OS is designed as an accountable co-pilot: specialist agents accelerate research, SEO/AEO/GEO, creative production, and workflow orchestration while human leaders retain final approval on strategy, finance, legal, and client delivery.',
  internationalExpansion:
    'Headquartered in Noida, Uttar Pradesh, India, Nexora Global OS is architected for global delivery across India, UAE, UK, EU, and the United States with localized currency, tax, and data privacy governance.',
  milestones: [
    {
      period: 'Foundation',
      title: 'Nexora Global OS Architecture & Brand Identity',
      detail: 'Established the unified Digital Marketing, Software Engineering, and AI Automation OS blueprint under Akul Dravin Group.',
    },
    {
      period: 'Platform Build',
      title: 'Multi-Tenant Portal, HRMS, Compliance & 55-Agent AI Engine',
      detail: 'Engineered isolated client portals, statutory document studio, maker-checker payroll, and 24/7 SEO/AIO/GEO automation.',
    },
    {
      period: 'January 1, 2027',
      title: 'Global Launch Edition',
      detail: 'Official rollout of 24 Monthly & One-Time service plans, multi-gateway QR checkout, and international expansion readiness.',
    },
  ],
};

export function FounderProfileView() {
  const [founder, setFounder] = useState<FounderData>(DEFAULT_FOUNDER);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    apiFetch<{ founder: FounderData }>('/leadership/founder', {}, false)
      .then((res) => {
        if (res.success && res.data?.founder) setFounder(res.data.founder);
      })
      .catch(() => {});
  }, []);

  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard?.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="container-page" style={{ display: 'flex', flexDirection: 'column', gap: 36 }}>
      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" style={{ fontSize: 13, color: 'var(--color-muted)', display: 'flex', gap: 8, alignItems: 'center' }}>
        <Link href="/" style={{ color: 'var(--color-navy)', textDecoration: 'none', fontWeight: 600 }}>Home</Link>
        <span>/</span>
        <Link href="/about" style={{ color: 'var(--color-navy)', textDecoration: 'none', fontWeight: 600 }}>About Nexora</Link>
        <span>/</span>
        <span style={{ color: '#9A7B3E', fontWeight: 700 }}>Founder &amp; CEO</span>
      </nav>

      {/* 1. Founder Introduction Hero (Ivory, Deep Navy & Champagne-Gold) */}
      <section
        className="panel"
        style={{
          background: 'linear-gradient(135deg, #FFFDF9 0%, #FFFFFF 55%, #F5F1E8 100%)',
          border: '1px solid #E5DEC9',
          display: 'grid',
          gap: 32,
          alignItems: 'center',
        }}
      >
        <div className="grid-responsive grid-responsive-2" style={{ alignItems: 'center', gap: 32 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <span
              className="badge"
              style={{
                width: 'fit-content',
                background: '#FAF5E8',
                color: '#8C6B2D',
                border: '1px solid #DFCFA8',
              }}
            >
              <Sparkles size={13} /> EXECUTIVE LEADERSHIP • {founder.company.toUpperCase()}
            </span>
            <h1 style={{ margin: 0, fontSize: 'clamp(30px, 4vw, 44px)', color: '#071B34', lineHeight: 1.15 }}>
              {founder.name}
            </h1>
            <div style={{ fontSize: 16, fontWeight: 700, color: '#9A7B3E', letterSpacing: '0.01em' }}>
              {founder.designation}
            </div>
            <p style={{ margin: 0, fontSize: 15.5, lineHeight: 1.7, color: '#202B3A' }}>
              {founder.introduction}
            </p>
            <div style={{ fontSize: 13, color: 'var(--color-muted)', display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span><MapPin size={13} style={{ verticalAlign: 'middle', marginRight: 5 }} /> {founder.officeAddress}</span>
              <span><Mail size={13} style={{ verticalAlign: 'middle', marginRight: 5 }} /> {founder.email}</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 6 }}>
              <Link href="/leadership" className="btn btn-navy">
                Corporate Leadership <ArrowRight size={15} />
              </Link>
              <Link href="/consultation" className="btn btn-outline">
                Book Executive Briefing
              </Link>
              {founder.linkedinUrl && (
                <a href={founder.linkedinUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
                  LinkedIn Profile
                </a>
              )}
              <button type="button" className="btn btn-outline" onClick={handleCopyLink} aria-label="Share Founder Profile">
                {copied ? <Check size={14} /> : <Share2 size={14} />} {copied ? 'Link Copied' : 'Share Profile'}
              </button>
            </div>
          </div>

          {/* Clean Executive Portrait — Zero text or logos overlaid on the face */}
          <div
            style={{
              borderRadius: 20,
              overflow: 'hidden',
              border: '2px solid #DFCFA8',
              boxShadow: '0 24px 48px -14px rgba(7, 27, 52, 0.18)',
              background: '#FFFFFF',
            }}
          >
            <img
              src={founder.portraitUrl}
              alt="Vikash Kumar — Founder, Director and Chief Executive Officer of Nexora Global OS"
              style={{
                width: '100%',
                maxHeight: 460,
                objectFit: 'cover',
                objectPosition: 'top center',
                display: 'block',
              }}
            />
          </div>
        </div>
      </section>

      {/* 2. About the Founder & 3. Founder's Vision */}
      <div className="grid-responsive grid-responsive-2" style={{ gap: 24 }}>
        <section className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <span className="badge" style={{ width: 'fit-content' }}>02 • About the Founder</span>
          <h2 style={{ margin: 0, fontSize: 22, color: '#071B34' }}>
            Leadership Rooted in AI, Technology &amp; Transparency
          </h2>
          {founder.about.map((para) => (
            <p key={para} style={{ margin: 0, fontSize: 14.5, lineHeight: 1.7, color: 'var(--color-text)' }}>
              {para}
            </p>
          ))}
        </section>

        <section
          className="panel"
          style={{
            background: 'linear-gradient(135deg, #071B34 0%, #142C4B 100%)',
            color: '#FFFFFF',
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
            justifyContent: 'center',
          }}
        >
          <span className="badge" style={{ background: 'rgba(201,168,106,0.2)', color: '#F3DFB4', border: '1px solid rgba(201,168,106,0.45)', width: 'fit-content' }}>
            <Compass size={13} /> 03 • Founder’s Vision
          </span>
          <h2 style={{ margin: 0, fontSize: 26, lineHeight: 1.25, color: '#FFFFFF' }}>
            “{founder.visionHeadline}”
          </h2>
          <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7, color: 'rgba(255,255,255,0.88)' }}>
            {founder.visionDescription}
          </p>
        </section>
      </div>

      {/* 4. Mission & Leadership Philosophy */}
      <section className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <span className="badge" style={{ width: 'fit-content' }}>04 • Mission &amp; Leadership Philosophy</span>
        <div className="grid-responsive grid-responsive-3">
          {founder.missionAndPhilosophy.map((item) => {
            const [head, ...rest] = item.split(':');
            return (
              <div key={item} className="card" style={{ borderTop: '3px solid #C9A86A' }}>
                <strong style={{ fontSize: 15, color: '#071B34', display: 'block', marginBottom: 6 }}>{head}</strong>
                <p style={{ margin: 0, fontSize: 13.5, color: 'var(--color-muted)', lineHeight: 1.6 }}>{rest.join(':')}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Message from the Founder (Editorial Letter) */}
      <section
        className="panel"
        style={{
          background: 'linear-gradient(180deg, #FFFDF8 0%, #FFFFFF 100%)',
          border: '1px solid #E5DEC9',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        <span className="badge" style={{ width: 'fit-content', background: '#FAF5E8', color: '#8C6B2D' }}>
          05 • Editorial Letter — Message from the Founder
        </span>
        <h2 style={{ margin: 0, fontSize: 24, color: '#071B34' }}>A Note to Clients, Partners &amp; Builders</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 880 }}>
          {founder.founderMessage.map((para) => (
            <p key={para} style={{ margin: 0, fontSize: 15.5, lineHeight: 1.75, color: '#202B3A' }}>
              {para}
            </p>
          ))}
        </div>
        <div style={{ marginTop: 8, paddingTop: 14, borderTop: '1px solid #E5DEC9' }}>
          <div style={{ fontFamily: 'Georgia, serif', fontStyle: 'italic', fontSize: 22, color: '#071B34' }}>
            {founder.name}
          </div>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#9A7B3E' }}>
            {founder.designation} — {founder.company}
          </div>
        </div>
      </section>

      {/* 6. Business Strategy, 7. AI & Automation Vision, 8. International Expansion */}
      <section className="grid-responsive grid-responsive-3">
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <Layers size={20} color="#1267E8" />
          <span className="badge" style={{ width: 'fit-content' }}>06 • Strategy &amp; Innovation</span>
          <h3 style={{ margin: 0, fontSize: 17, color: '#071B34' }}>Business Strategy &amp; Innovation</h3>
          <p style={{ margin: 0, fontSize: 13.5, color: 'var(--color-muted)', lineHeight: 1.6 }}>{founder.businessStrategy}</p>
        </div>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <Bot size={20} color="#1267E8" />
          <span className="badge" style={{ width: 'fit-content' }}>07 • AI &amp; Automation</span>
          <h3 style={{ margin: 0, fontSize: 17, color: '#071B34' }}>AI &amp; Automation Vision</h3>
          <p style={{ margin: 0, fontSize: 13.5, color: 'var(--color-muted)', lineHeight: 1.6 }}>{founder.aiAutomationVision}</p>
        </div>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <Globe2 size={20} color="#1267E8" />
          <span className="badge" style={{ width: 'fit-content' }}>08 • Global Expansion</span>
          <h3 style={{ margin: 0, fontSize: 17, color: '#071B34' }}>International Business Expansion</h3>
          <p style={{ margin: 0, fontSize: 13.5, color: 'var(--color-muted)', lineHeight: 1.6 }}>{founder.internationalExpansion}</p>
        </div>
      </section>

      {/* 9. Corporate Leadership & 10. Company Journey and Milestones */}
      <div className="grid-responsive grid-responsive-2">
        <section className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <span className="badge" style={{ width: 'fit-content' }}>09 • Corporate Leadership</span>
          <h2 style={{ margin: 0, fontSize: 20, color: '#071B34' }}>Executive Governance &amp; Organization</h2>
          <p style={{ margin: 0, fontSize: 14, color: 'var(--color-muted)', lineHeight: 1.6 }}>
            Nexora Global OS operates with clear accountability under Founder &amp; CEO <strong>Vikash Kumar</strong>. Additional C-suite and department leadership seats are transparently listed on our Leadership page as positions open for appointment.
          </p>
          <div style={{ display: 'flex', gap: 10, marginTop: 'auto' }}>
            <Link href="/leadership" className="btn btn-primary" style={{ fontSize: 13 }}>
              <Briefcase size={14} /> View Leadership Structure
            </Link>
            <Link href="/careers" className="btn btn-outline" style={{ fontSize: 13 }}>
              Explore Open Roles
            </Link>
          </div>
        </section>

        <section className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <span className="badge" style={{ width: 'fit-content' }}>10 • Company Journey &amp; Milestones</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {founder.milestones.map((m) => (
              <div key={m.title} style={{ borderLeft: '3px solid #C9A86A', paddingLeft: 12 }}>
                <div style={{ fontSize: 11.5, fontWeight: 800, color: '#9A7B3E' }}>{m.period}</div>
                <strong style={{ fontSize: 14, color: '#071B34' }}>{m.title}</strong>
                <div style={{ fontSize: 12.5, color: 'var(--color-muted)', marginTop: 2 }}>{m.detail}</div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
