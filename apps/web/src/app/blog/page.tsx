'use client';

import React, { useState } from 'react';
import { BookOpen } from 'lucide-react';

const ARTICLES = [
  {
    id: 'art-1',
    category: 'AI Workforce',
    title: 'How 55 Specialist AI Agents Replace Fragmented Agency Tools',
    readTime: '6 min read',
    summary: 'Inside our Request -> Validate -> Plan -> Execute -> Verify -> Approve -> Deliver -> Audit runtime.',
  },
  {
    id: 'art-2',
    category: 'Performance Ads',
    title: 'Competitor Ads Intelligence (WF-03): Hook, Offer & CTA Frameworks Without Copycatting',
    readTime: '5 min read',
    summary: 'How AG-024 and AG-025 analyze public Meta & Google Ad Libraries to surface high-converting angles.',
  },
  {
    id: 'art-3',
    category: 'Engineering & Security',
    title: 'Enforcing Multi-Tenant Isolation with PostgreSQL Row-Level Security',
    readTime: '7 min read',
    summary: 'Why tenant_id columns alone are insufficient and how FORCE ROW LEVEL SECURITY protects client data.',
  },
];

export default function BlogPage() {
  const [cat, setCat] = useState('All');
  const visible = cat === 'All' ? ARTICLES : ARTICLES.filter((a) => a.category === cat);

  return (
    <div className="container-page" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div>
        <span className="badge"><BookOpen size={13} /> PUB-10 • Knowledge Center</span>
        <h1 style={{ margin: '8px 0 6px', fontSize: 28, color: 'var(--color-navy)' }}>
          Growth, AI & Engineering Insights
        </h1>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {['All', 'AI Workforce', 'Performance Ads', 'Engineering & Security'].map((c) => (
          <button
            key={c}
            type="button"
            className={`btn ${cat === c ? 'btn-navy' : 'btn-outline'}`}
            style={{ padding: '6px 12px', fontSize: 12 }}
            onClick={() => setCat(c)}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid-responsive grid-responsive-3">
        {visible.map((a) => (
          <article key={a.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="badge">{a.category}</span>
              <span style={{ fontSize: 12, color: 'var(--color-muted)' }}>{a.readTime}</span>
            </div>
            <h2 style={{ margin: 0, fontSize: 16, color: 'var(--color-navy)' }}>{a.title}</h2>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--color-muted)', lineHeight: 1.5 }}>{a.summary}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
