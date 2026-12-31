'use client';

import Link from 'next/link';
import React, { useEffect, useState } from 'react';
import { Bot, CheckCircle2, Globe2, Search, Sparkles, TrendingUp } from 'lucide-react';
import { apiFetch } from '../../lib/api';

interface GeoCitation {
  engine: string;
  botName: string;
  crawlStatus: string;
  citationSharePercent: number;
  monthlyCitations: number;
  trend: string;
}

interface GeoAudit {
  auditId: string;
  domain: string;
  overallGeoScore: number;
  estimatedCitationLift: string;
  pillars: Array<{ name: string; score: number; status: string; finding: string }>;
  recommendations: string[];
}

interface GeoStatus {
  overallGeoScore: number;
  totalMonthlyAiCitations: number;
  citations: GeoCitation[];
  latestAudit: GeoAudit;
}

interface GeoPack {
  packId: string;
  topic: string;
  answerFirstSummary: string;
  expertQuote: string;
  comparisonMarkdown: string;
  jsonLdSchema: string;
}

export default function GeoCommandCenterPage() {
  const [status, setStatus] = useState<GeoStatus | null>(null);
  const [auditDomain, setAuditDomain] = useState('');
  const [activeAudit, setActiveAudit] = useState<GeoAudit | null>(null);
  const [topic, setTopic] = useState('AI Digital Marketing & Software Agency');
  const [region, setRegion] = useState('India (Bihar & Global)');
  const [generatedPack, setGeneratedPack] = useState<GeoPack | null>(null);

  const loadStatus = () => {
    apiFetch<GeoStatus>('/geo/status', {}, false)
      .then((res) => {
        if (res.success && res.data) {
          setStatus(res.data);
          if (!activeAudit) setActiveAudit(res.data.latestAudit);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadStatus();
  }, []);

  const handleAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch<GeoAudit>(
      '/geo/audit',
      { method: 'POST', body: JSON.stringify({ domain: auditDomain || 'nexora-global-os' }) },
      false
    );
    if (res.success && res.data) {
      setActiveAudit(res.data);
      loadStatus();
    }
  };

  const handleGeneratePack = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch<GeoPack>(
      '/geo/generate-pack',
      { method: 'POST', body: JSON.stringify({ topic, region }) },
      false
    );
    if (res.success && res.data) {
      setGeneratedPack(res.data);
    }
  };

  return (
    <div className="container-page" style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <section
        className="panel"
        style={{ background: 'linear-gradient(135deg, #142C4B 0%, #24508F 100%)', color: '#fff' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 14, alignItems: 'center' }}>
          <div style={{ maxWidth: 740 }}>
            <span className="badge" style={{ background: 'rgba(255,255,255,0.16)', color: '#fff' }}>
              <Sparkles size={13} /> GENERATIVE ENGINE OPTIMIZATION (GEO) • 2027 AI SEARCH
            </span>
            <h1 style={{ margin: '10px 0 6px', fontSize: 30 }}>
              Rank #1 Inside ChatGPT, Perplexity, Google AI Overviews, Gemini &amp; Claude
            </h1>
            <p style={{ margin: 0, fontSize: 14.5, color: 'rgba(255,255,255,0.86)', lineHeight: 1.55 }}>
              Autonomous GEO Engine powered by Answer-First formatting, credible statistics, Schema.org JSON-LD parity, AI Crawler access (<span className="mono">OAI-SearchBot</span>, <span className="mono">PerplexityBot</span>, <span className="mono">ClaudeBot</span>), and <span className="mono">/llms.txt</span> + <span className="mono">/llms-full.txt</span>.
            </p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <Link href="/llms.txt" className="btn btn-primary" style={{ fontSize: 12.5 }}>View /llms.txt</Link>
            <Link href="/llms-full.txt" className="btn btn-outline" style={{ background: '#fff', fontSize: 12.5 }}>View /llms-full.txt</Link>
          </div>
        </div>
      </section>

      {/* AI Citation Share */}
      {status && (
        <section>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
            <h2 style={{ margin: 0, fontSize: 18, color: 'var(--color-navy)', display: 'flex', alignItems: 'center', gap: 8 }}>
              <TrendingUp size={18} color="var(--color-primary)" /> Live AI Search Citation Share ({status.totalMonthlyAiCitations.toLocaleString()} Monthly Citations)
            </h2>
            <span className="badge badge-success">Overall GEO Score: {status.overallGeoScore}/100</span>
          </div>
          <div className="grid-responsive grid-responsive-2 grid-responsive-3">
            {status.citations.map((c) => (
              <div key={c.engine} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ fontSize: 15, color: 'var(--color-navy)' }}>{c.engine}</strong>
                  <span className="badge badge-success">{c.trend}</span>
                </div>
                <div className="mono" style={{ fontSize: 11.5, color: 'var(--color-muted)' }}>Bot: {c.botName}</div>
                <div className="tabular-nums" style={{ fontSize: 24, fontWeight: 800, color: 'var(--color-primary)' }}>
                  {c.citationSharePercent}% <span style={{ fontSize: 12, color: 'var(--color-muted)', fontWeight: 600 }}>({c.monthlyCitations} citations)</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Live GEO Auditor + 1-Click GEO Pack Generator */}
      <div className="grid-responsive grid-responsive-2">
        <section className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 style={{ margin: 0, fontSize: 18, color: 'var(--color-navy)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Search size={18} color="var(--color-primary)" /> Live GEO Readiness Auditor
          </h2>
          <form onSubmit={handleAudit} style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <input
              className="input"
              style={{ flex: '1 1 220px' }}
              placeholder="Enter domain (e.g. mybrand.com or nexora)"
              value={auditDomain}
              onChange={(e) => setAuditDomain(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">Run GEO Audit</button>
          </form>

          {activeAudit && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: 14, color: 'var(--color-navy)' }}>{activeAudit.domain}</strong>
                <span className="badge badge-success">{activeAudit.overallGeoScore}/100 • {activeAudit.estimatedCitationLift}</span>
              </div>
              {activeAudit.pillars.map((p) => (
                <div key={p.name} style={{ border: '1px solid var(--color-border)', borderRadius: 10, padding: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 700 }}>
                    <span>{p.name}</span>
                    <span style={{ color: p.status === 'optimal' ? 'var(--color-success)' : 'var(--color-warning)' }}>{p.score}/100</span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--color-muted)', marginTop: 3 }}>{p.finding}</div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 style={{ margin: 0, fontSize: 18, color: 'var(--color-navy)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Bot size={18} color="var(--color-primary)" /> Auto-GEO Content &amp; JSON-LD Generator
          </h2>
          <form onSubmit={handleGeneratePack} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <input className="input" required placeholder="Topic / Service" value={topic} onChange={(e) => setTopic(e.target.value)} />
            <input className="input" required placeholder="Target Region" value={region} onChange={(e) => setRegion(e.target.value)} />
            <button type="submit" className="btn btn-navy">Generate AI-Citable GEO Pack</button>
          </form>

          {generatedPack && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 12.5 }}>
              <div className="badge badge-success" style={{ width: 'fit-content' }}>
                <CheckCircle2 size={13} /> Pack Generated: {generatedPack.packId}
              </div>
              <div className="card" style={{ padding: 12 }}>
                <strong>Answer-First Block:</strong>
                <p style={{ margin: '4px 0 0', color: 'var(--color-text)' }}>{generatedPack.answerFirstSummary}</p>
              </div>
              <div className="card" style={{ padding: 12 }}>
                <strong>Attributed Expert Quote (+40% Citation Lift):</strong>
                <p style={{ margin: '4px 0 0', fontStyle: 'italic', color: 'var(--color-muted)' }}>{generatedPack.expertQuote}</p>
              </div>
              <div className="card" style={{ padding: 12 }}>
                <strong>FAQPage JSON-LD Schema:</strong>
                <pre className="mono" style={{ margin: '6px 0 0', fontSize: 11, overflowX: 'auto', whiteSpace: 'pre-wrap' }}>
                  {generatedPack.jsonLdSchema}
                </pre>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
