'use client';

import Link from 'next/link';
import React, { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Mail, Repeat, Send, Sparkles, Target, TrendingUp } from 'lucide-react';
import { apiFetch } from '../../lib/api';

interface FunnelState {
  stages: Array<{
    stageNumber: number;
    name: string;
    inFunnelCount: number;
    conversionNote: string;
    keyInsight: string;
    activeAutomations: string[];
  }>;
  metrics: {
    awarenessReach: number;
    aiAnswerCitations: number;
    microInfluencersActive: number;
    emailListCount: number;
    retargetingPoolSize: number;
    firstVisitBuyRatePercent: number;
    landingConversionRatePercent: number;
    customersConverted: number;
    repeatSalesCount: number;
    retentionProfitLiftRange: string;
  };
  emailSubscribers: Array<{ id: string; name: string; email: string; leadMagnet: string; subscribedAt: string }>;
  adSignalsSent: Array<{ id: string; platform: string; signalType: string; valueFormatted: string; sentAt: string }>;
  retentionCampaigns: Array<{ id: string; type: string; audienceCount: number; status: string; triggeredAt: string }>;
}

export default function Funnel2027Page() {
  const [funnel, setFunnel] = useState<FunnelState | null>(null);
  const [subName, setSubName] = useState('');
  const [subEmail, setSubEmail] = useState('');
  const [leadMagnet, setLeadMagnet] = useState('2027 AI Growth, SEO & GEO Playbook PDF');
  const [sigPlatform, setSigPlatform] = useState<'Google AI Max' | 'Meta Advantage+ CAPI'>('Google AI Max');
  const [sigValue, setSigValue] = useState('₹89,999 (Qualified Enterprise Sale)');
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadFunnel = () => {
    apiFetch<FunnelState>('/funnel/2027', {}, false)
      .then((res) => {
        if (res.success && res.data) setFunnel(res.data);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadFunnel();
  }, []);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch('/funnel/subscribe', {
      method: 'POST',
      body: JSON.stringify({ name: subName, email: subEmail, leadMagnet }),
    }, false);
    if (res.success) {
      setFeedback('Stage 2 Lead Magnet captured & synced to Retargeting Pool!');
      setSubName('');
      setSubEmail('');
      loadFunnel();
    }
  };

  const handleSendSignal = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch('/funnel/signal', {
      method: 'POST',
      body: JSON.stringify({ platform: sigPlatform, signalType: 'purchase_value', valueFormatted: sigValue }),
    }, false);
    if (res.success) {
      setFeedback(`Stage 3 Conversion Signal sent to ${sigPlatform}!`);
      loadFunnel();
    }
  };

  const handleTriggerRetention = async (type: 'Email Follow-Up' | 'Loyalty Offer (15% OFF)' | 'VIP Support Check-In') => {
    const res = await apiFetch('/funnel/retention/trigger', {
      method: 'POST',
      body: JSON.stringify({ type }),
    }, false);
    if (res.success) {
      setFeedback(`Stage 4 ${type} dispatched — Repeat Sales boosted!`);
      loadFunnel();
    }
  };

  return (
    <div className="container-page" style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <section
        className="panel"
        style={{ background: 'linear-gradient(135deg, #0D1E35 0%, #142C4B 55%, #2B5DA4 100%)', color: '#fff' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 14, alignItems: 'center' }}>
          <div style={{ maxWidth: 760 }}>
            <span className="badge" style={{ background: 'rgba(255,255,255,0.16)', color: '#fff' }}>
              <Sparkles size={13} /> 2027 4-STAGE DIGITAL MARKETING FUNNEL ENGINE
            </span>
            <h1 style={{ margin: '10px 0 6px', fontSize: 30 }}>
              Awareness → Consideration → Conversion → Retention (Fully Automated)
            </h1>
            <p style={{ margin: 0, fontSize: 14.5, color: 'rgba(255,255,255,0.88)', lineHeight: 1.55 }}>
              Built for 2027 reality: 58% fewer clicks on traditional SERP solved by AI Citations &amp; Micro-Influencers; 2–3% first-visit buyers captured via Lead Magnets &amp; Retargeting; Google AI Max &amp; Meta fed with real ₹/$ conversion signals; +5% Retention = 25–95% more profit.
            </p>
          </div>
          {feedback && <span className="badge badge-success">{feedback}</span>}
        </div>
      </section>

      {/* 4 Stages Overview */}
      {funnel && (
        <section className="grid-responsive grid-responsive-2 grid-responsive-4">
          {funnel.stages.map((st) => (
            <div key={st.stageNumber} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="badge">Stage {st.stageNumber} / 4</span>
                <span className="badge badge-success tabular-nums">{st.inFunnelCount} In Funnel</span>
              </div>
              <h2 style={{ margin: 0, fontSize: 19, color: 'var(--color-navy)' }}>{st.name}</h2>
              <p style={{ margin: 0, fontSize: 12.5, color: 'var(--color-primary)', fontWeight: 600 }}>{st.conversionNote}</p>
              <p style={{ margin: 0, fontSize: 12, color: 'var(--color-muted)' }}>{st.keyInsight}</p>
              <div style={{ marginTop: 'auto', paddingTop: 6, display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                {st.activeAutomations.map((a) => (
                  <span key={a} className="badge" style={{ fontSize: 10.5 }}>{a}</span>
                ))}
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Interactive Stage 2, Stage 3, Stage 4 Workflows */}
      <div className="grid-responsive grid-responsive-3">
        {/* Stage 2: Lead Magnet & Email Asset */}
        <section className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 style={{ margin: 0, fontSize: 17, color: 'var(--color-navy)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Mail size={17} color="var(--color-primary)" /> Stage 2: Email List &amp; Lead Magnet
          </h2>
          <p style={{ margin: 0, fontSize: 12.5, color: 'var(--color-muted)' }}>
            Email List: <strong>{funnel?.metrics.emailListCount ?? 242}</strong> • Retargeting Pool: <strong>{funnel?.metrics.retargetingPoolSize ?? 588}</strong>
          </p>
          <form onSubmit={handleSubscribe} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <input className="input" required placeholder="Visitor Name" value={subName} onChange={(e) => setSubName(e.target.value)} />
            <input className="input" type="email" required placeholder="Email Address" value={subEmail} onChange={(e) => setSubEmail(e.target.value)} />
            <select className="select" value={leadMagnet} onChange={(e) => setLeadMagnet(e.target.value)}>
              <option value="2027 AI Growth, SEO & GEO Playbook PDF">2027 AI Growth &amp; GEO Playbook</option>
              <option value="Enterprise Case Studies & ROI Deck">Enterprise Case Studies Deck</option>
              <option value="Free 80-Point Funnel & Ads Audit">Free 80-Point Funnel Audit</option>
            </select>
            <button type="submit" className="btn btn-primary" style={{ fontSize: 13 }}>
              Capture Lead &amp; Sync Retargeting
            </button>
          </form>
        </section>

        {/* Stage 3: Feed Good Data to Google AI Max & Meta */}
        <section className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 style={{ margin: 0, fontSize: 17, color: 'var(--color-navy)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Target size={17} color="var(--color-primary)" /> Stage 3: Feed AI Ad Signals
          </h2>
          <p style={{ margin: 0, fontSize: 12.5, color: 'var(--color-muted)' }}>
            Landing Conv: <strong>{funnel?.metrics.landingConversionRatePercent ?? 6.6}%</strong> • Customers: <strong>{funnel?.metrics.customersConverted ?? 31}</strong>
          </p>
          <form onSubmit={handleSendSignal} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <select className="select" value={sigPlatform} onChange={(e) => setSigPlatform(e.target.value as typeof sigPlatform)}>
              <option value="Google AI Max">Google AI Max (Enhanced Conv.)</option>
              <option value="Meta Advantage+ CAPI">Meta Advantage+ CAPI</option>
            </select>
            <input className="input" required value={sigValue} onChange={(e) => setSigValue(e.target.value)} />
            <button type="submit" className="btn btn-navy" style={{ fontSize: 13 }}>
              <Send size={14} /> Send Qualified Value Signal
            </button>
          </form>
          <div style={{ fontSize: 11.5, color: 'var(--color-muted)' }}>
            Latest: {funnel?.adSignalsSent[0]?.platform} — {funnel?.adSignalsSent[0]?.valueFormatted}
          </div>
        </section>

        {/* Stage 4: Retention & Repeat Sales */}
        <section className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 style={{ margin: 0, fontSize: 17, color: 'var(--color-navy)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Repeat size={17} color="var(--color-success)" /> Stage 4: Retention (+25–95% Profit)
          </h2>
          <p style={{ margin: 0, fontSize: 12.5, color: 'var(--color-muted)' }}>
            Repeat Sales: <strong>{funnel?.metrics.repeatSalesCount ?? 40}</strong> • Profit Lift: <strong>{funnel?.metrics.retentionProfitLiftRange ?? '25%–95%'}</strong>
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <button type="button" className="btn btn-primary" style={{ fontSize: 12.5 }} onClick={() => handleTriggerRetention('Loyalty Offer (15% OFF)')}>
              <CheckCircle2 size={14} /> Send 15% Loyalty Offer
            </button>
            <button type="button" className="btn btn-outline" style={{ fontSize: 12.5 }} onClick={() => handleTriggerRetention('Email Follow-Up')}>
              Trigger Post-Sale Email Sequence
            </button>
            <button type="button" className="btn btn-outline" style={{ fontSize: 12.5 }} onClick={() => handleTriggerRetention('VIP Support Check-In')}>
              Run VIP Support Check-In
            </button>
          </div>
        </section>
      </div>

      {/* Quick Links */}
      <section className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div style={{ fontSize: 13.5, color: 'var(--color-navy)' }}>
          <TrendingUp size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
          <strong>Connected End-to-End:</strong> Stage 1 feeds from <Link href="/geo">/geo</Link>, Stage 3 converts on <Link href="/pricing">/pricing</Link>, and Stage 4 retains inside <Link href="/portal">/portal</Link>.
        </div>
        <Link href="/pricing" className="btn btn-primary" style={{ fontSize: 13 }}>
          Open High-Converting Plans <ArrowRight size={14} />
        </Link>
      </section>
    </div>
  );
}
