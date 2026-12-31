'use client';

import Link from 'next/link';
import React from 'react';
import { Bot, Globe, ShieldCheck, Users } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="container-page" style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <div className="panel" style={{ display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'center' }}>
        <img
          src="/images/nexora-symbol.jpg"
          alt="Nexora Global OS Official 3D Emblem"
          style={{ width: 96, height: 96, borderRadius: 18, objectFit: 'cover', border: '1px solid var(--color-border)', boxShadow: '0 12px 28px rgba(20,44,75,0.14)' }}
        />
        <div style={{ flex: '1 1 320px', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <span className="badge" style={{ width: 'fit-content' }}>PUB-09 • Powered by Akul Dravin Group • Official Brand Kit</span>
          <h1 style={{ margin: 0, fontSize: 30, color: 'var(--color-navy)' }}>
            Nexora Global OS — Powered by Akul Dravin Group
          </h1>
          <p style={{ margin: 0, fontSize: 15, lineHeight: 1.65, color: 'var(--color-muted)' }}>
            Corporate HQ: <strong>F1-01, Sector 15, Noida, Uttar Pradesh, India - 201301</strong>.
            Official Contacts: <strong>info@nexus.akuldravin.com</strong> • <strong>sales@nexus.akuldravin.com</strong> • <strong>support@nexus.akuldravin.com</strong> • <strong>hr@nexus.akuldravin.com</strong>.
            Our 55 specialist AI agents handle repeatable research, drafting, QA, and reporting, while qualified human leaders control strategy, creative direction, financial approvals, and production deployments.
          </p>
        </div>
      </div>

      <div className="grid-responsive grid-responsive-2 grid-responsive-4">
        <div className="card">
          <Globe size={20} color="var(--color-primary)" />
          <h2 style={{ fontSize: 16, color: 'var(--color-navy)' }}>Global From Day One</h2>
          <p style={{ fontSize: 13, color: 'var(--color-muted)' }}>
            Multi-currency billing (`USD`, `EUR`, `GBP`, `AED`, `INR`) with regional tax and privacy profiles.
          </p>
        </div>
        <div className="card">
          <Bot size={20} color="var(--color-primary)" />
          <h2 style={{ fontSize: 16, color: 'var(--color-navy)' }}>55 Reusable Agents</h2>
          <p style={{ fontSize: 13, color: 'var(--color-muted)' }}>
            Allowlisted tools, structured output schemas, and strict budget caps per run.
          </p>
        </div>
        <div className="card">
          <ShieldCheck size={20} color="var(--color-primary)" />
          <h2 style={{ fontSize: 16, color: 'var(--color-navy)' }}>Zero Cross-Tenant Leaks</h2>
          <p style={{ fontSize: 13, color: 'var(--color-muted)' }}>
            PostgreSQL Row-Level Security (RLS) isolates every client workspace and AI knowledge base.
          </p>
        </div>
        <div className="card">
          <Users size={20} color="var(--color-primary)" />
          <h2 style={{ fontSize: 16, color: 'var(--color-navy)' }}>Human-Approved Gates</h2>
          <p style={{ fontSize: 13, color: 'var(--color-muted)' }}>
            No live ad spend, contract, or production release executes without explicit sign-off.
          </p>
        </div>
      </div>

      <div>
        <Link href="/consultation" className="btn btn-primary">
          Book Executive Strategy Briefing
        </Link>
      </div>
    </div>
  );
}
