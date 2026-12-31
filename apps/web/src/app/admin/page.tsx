'use client';

import Link from 'next/link';
import React, { useEffect, useState } from 'react';
import { AuditEvent, IntegrationItem, Lead, LeadStage, Project, Proposal } from '@agency/types';
import { Activity, FileText, Lock, Plug, ShieldCheck, Users } from 'lucide-react';
import { apiFetch, formatMoney } from '../../lib/api';

interface OverviewStats {
  activeClients: number;
  openLeads: number;
  activeProjects: number;
  pendingApprovals: number;
  agencyRevenueUsdMinor: number;
  adSpendPassThroughUsdMinor: number;
  aiOperationsCostUsd: number;
  activeAgentsCount: number;
}

export default function AdminOSPage() {
  const [stats, setStats] = useState<OverviewStats | null>(null);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [integrations, setIntegrations] = useState<IntegrationItem[]>([]);
  const [audits, setAudits] = useState<AuditEvent[]>([]);
  const [isolationResult, setIsolationResult] = useState<string | null>(null);
  const [bannerTitle, setBannerTitle] = useState('');
  const [bannerSub, setBannerSub] = useState('');
  const [bannerCode, setBannerCode] = useState('FESTIVE15');
  const [bannerPct, setBannerPct] = useState('15');
  const [cmsMsg, setCmsMsg] = useState<string | null>(null);
  const [founderLinkedin, setFounderLinkedin] = useState('');
  const [roleIdToAssign, setRoleIdToAssign] = useState('role-cto');
  const [roleAssignee, setRoleAssignee] = useState('');

  const loadAll = async () => {
    try {
      const [ov, ld, pr, ig, au] = await Promise.all([
        apiFetch<OverviewStats>('/analytics/overview'),
        apiFetch<Lead[]>('/leads'),
        apiFetch<Proposal[]>('/proposals'),
        apiFetch<IntegrationItem[]>('/integrations'),
        apiFetch<AuditEvent[]>('/audit-events'),
      ]);
      if (ov.success && ov.data) setStats(ov.data);
      if (ld.success && ld.data) setLeads(ld.data);
      if (pr.success && pr.data) setProposals(pr.data);
      if (ig.success && ig.data) setIntegrations(ig.data);
      if (au.success && au.data) setAudits(au.data);
    } catch {
      // ignore if API offline
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const updateLeadStage = async (id: string, stage: LeadStage) => {
    await apiFetch(`/leads/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ stage }),
    });
    loadAll();
  };

  const generateProposalFromLead = async (lead: Lead) => {
    await apiFetch('/proposals', {
      method: 'POST',
      body: JSON.stringify({
        leadId: lead.id,
        clientName: lead.company,
        title: `${lead.serviceInterest} — ${lead.company}`,
        currency: lead.budgetCurrency,
        subtotalMinor: lead.estimatedBudgetMinor || 500000,
        taxMinor: 0,
        scopeItems: [lead.serviceInterest, 'Dedicated Account & AI Workflow Setup', 'Monthly Executive Reporting'],
      }),
    });
    loadAll();
  };

  const testCrossTenantIsolation = async () => {
    const res = await apiFetch<Project>('/projects/proj-999');
    if (!res.success && res.error) {
      setIsolationResult(`BLOCKED (${res.error.code}): ${res.error.message}`);
      loadAll();
    } else if (res.success && res.data) {
      setIsolationResult(`Allowed (you are currently signed in as Tenant 2): ${res.data.name}`);
    }
  };

  const handlePublishBannerAndCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const pct = Number(bannerPct || 10);
    await apiFetch('/coupons', {
      method: 'POST',
      body: JSON.stringify({ code: bannerCode, discountPercent: pct, label: `${pct}% Promo Offer` }),
    });
    const res = await apiFetch('/cms/banners', {
      method: 'POST',
      body: JSON.stringify({
        badge: `LIMITED OFFER • ${pct}% OFF`,
        title: bannerTitle,
        subtitle: bannerSub,
        discountCode: bannerCode,
        discountPercent: pct,
      }),
    });
    if (res.success) {
      setCmsMsg(`Published Banner & ${pct}% Coupon (${bannerCode}) live to Landing Page!`);
      setBannerTitle('');
      setBannerSub('');
    }
  };

  const handleUpdateFounderAndRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (founderLinkedin.trim()) {
      await apiFetch('/leadership/founder', {
        method: 'PATCH',
        body: JSON.stringify({ linkedinUrl: founderLinkedin.trim() }),
      });
    }
    if (roleAssignee.trim()) {
      await apiFetch(`/leadership/roles/${roleIdToAssign}`, {
        method: 'PATCH',
        body: JSON.stringify({ occupantName: roleAssignee.trim() }),
      });
    }
    setCmsMsg('Updated Founder & Corporate Leadership CMS!');
    setRoleAssignee('');
  };

  return (
    <div className="container-page" style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
        <div>
          <h1 style={{ margin: '0 0 6px', fontSize: 28, color: 'var(--color-navy)' }}>
            Admin OS & Executive Governance
          </h1>
          <p style={{ margin: 0, fontSize: 14, color: 'var(--color-muted)' }}>
            ADM-01..ADM-15: Executive P&L (Agency Fee vs Ad Pass-Through), CRM Pipeline, Proposals, Integrations & RLS Audit.
          </p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <Link href="/head-branch" className="btn btn-primary" style={{ fontSize: 13 }}>
            Head Branch (HQ)
          </Link>
          <Link href="/branches" className="btn btn-outline" style={{ fontSize: 13 }}>
            Multiple Branches
          </Link>
          <Link href="/payroll" className="btn btn-outline" style={{ fontSize: 13 }}>
            Payroll &amp; Commissions
          </Link>
          <Link href="/compliance" className="btn btn-outline" style={{ fontSize: 13 }}>
            Compliance (S1–S10)
          </Link>
          <Link href="/geo" className="btn btn-outline" style={{ fontSize: 13 }}>
            GEO Engine
          </Link>
          <Link href="/funnel" className="btn btn-outline" style={{ fontSize: 13 }}>
            2027 Funnel
          </Link>
          <Link href="/documents" className="btn btn-outline" style={{ fontSize: 13 }}>
            Salary Slips & Certs
          </Link>
          <button type="button" className="btn btn-outline" onClick={testCrossTenantIsolation}>
            <Lock size={15} /> Test Tenant Isolation (proj-999)
          </button>
        </div>
      </div>

      {isolationResult && (
        <div className="card" style={{ background: 'var(--color-soft-blue)', borderColor: 'var(--color-primary)' }}>
          <strong style={{ fontSize: 13, color: 'var(--color-navy)' }}>Security Isolation Probe: </strong>
          <span className="mono" style={{ fontSize: 13 }}>{isolationResult}</span>
        </div>
      )}

      {/* Landing Banner & Coupon CMS */}
      <section className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <h2 style={{ margin: 0, fontSize: 17, color: 'var(--color-navy)' }}>
            Landing Page Banner &amp; Discount Coupon Manager (2% / 5% / 10% / 20%+)
          </h2>
          {cmsMsg && <span className="badge badge-success">{cmsMsg}</span>}
        </div>
        <form onSubmit={handlePublishBannerAndCoupon} style={{ display: 'grid', gap: 10 }} className="grid-responsive grid-responsive-4">
          <input className="input" required placeholder="Banner Headline (e.g. 20% OFF Websites)" value={bannerTitle} onChange={(e) => setBannerTitle(e.target.value)} />
          <input className="input" required placeholder="Offer Subtitle" value={bannerSub} onChange={(e) => setBannerSub(e.target.value)} />
          <input className="input" required placeholder="Coupon Code (e.g. OFFER20)" value={bannerCode} onChange={(e) => setBannerCode(e.target.value)} />
          <div style={{ display: 'flex', gap: 8 }}>
            <input className="input" type="number" min={1} max={50} style={{ width: 80 }} value={bannerPct} onChange={(e) => setBannerPct(e.target.value)} />
            <button type="submit" className="btn btn-primary" style={{ whiteSpace: 'nowrap' }}>Publish Live</button>
          </div>
        </form>
        <form onSubmit={handleUpdateFounderAndRole} style={{ display: 'grid', gap: 10, borderTop: '1px solid var(--color-border)', paddingTop: 12 }} className="grid-responsive grid-responsive-4">
          <input className="input" placeholder="Founder LinkedIn URL (Optional)" value={founderLinkedin} onChange={(e) => setFounderLinkedin(e.target.value)} />
          <select className="select" value={roleIdToAssign} onChange={(e) => setRoleIdToAssign(e.target.value)}>
            <option value="role-director">Director / Executive Leadership</option>
            <option value="role-cto">Chief Technology Officer (CTO)</option>
            <option value="role-coo">Chief Operating Officer (COO)</option>
            <option value="role-cmo">Chief Marketing Officer (CMO)</option>
            <option value="role-head-ai">Head of AI &amp; Automation</option>
            <option value="role-head-dm">Head of Digital Marketing</option>
            <option value="role-head-bd">Head of Business Development</option>
            <option value="role-head-ops">Head of Operations</option>
            <option value="role-head-cs">Client Success Leadership</option>
          </select>
          <input className="input" placeholder="Appoint Executive Name (or blank)" value={roleAssignee} onChange={(e) => setRoleAssignee(e.target.value)} />
          <button type="submit" className="btn btn-navy">Save Leadership CMS</button>
        </form>
      </section>

      {/* Executive KPIs */}
      {stats && (
        <section className="grid-responsive grid-responsive-2 grid-responsive-4">
          <div className="card">
            <div style={{ fontSize: 12, color: 'var(--color-muted)' }}>Agency Fee Revenue</div>
            <div className="tabular-nums" style={{ fontSize: 24, fontWeight: 800, color: 'var(--color-navy)', marginTop: 4 }}>
              {formatMoney(stats.agencyRevenueUsdMinor, 'USD')}
            </div>
            <div style={{ fontSize: 11, color: 'var(--color-muted)', marginTop: 4 }}>
              Tracked separately from client ad spend
            </div>
          </div>
          <div className="card">
            <div style={{ fontSize: 12, color: 'var(--color-muted)' }}>Ad Spend Pass-Through</div>
            <div className="tabular-nums" style={{ fontSize: 24, fontWeight: 800, color: 'var(--color-primary)', marginTop: 4 }}>
              {formatMoney(stats.adSpendPassThroughUsdMinor, 'USD')}
            </div>
            <div style={{ fontSize: 11, color: 'var(--color-muted)', marginTop: 4 }}>
              Client media budget
            </div>
          </div>
          <div className="card">
            <div style={{ fontSize: 12, color: 'var(--color-muted)' }}>Open Leads / Active Projects</div>
            <div className="tabular-nums" style={{ fontSize: 24, fontWeight: 800, color: 'var(--color-navy)', marginTop: 4 }}>
              {stats.openLeads} / {stats.activeProjects}
            </div>
            <div style={{ fontSize: 11, color: 'var(--color-muted)', marginTop: 4 }}>
              {stats.pendingApprovals} pending human/client gates
            </div>
          </div>
          <div className="card">
            <div style={{ fontSize: 12, color: 'var(--color-muted)' }}>AI Workforce (55 Agents)</div>
            <div className="tabular-nums" style={{ fontSize: 24, fontWeight: 800, color: 'var(--color-success)', marginTop: 4 }}>
              ${stats.aiOperationsCostUsd.toFixed(2)}
            </div>
            <div style={{ fontSize: 11, color: 'var(--color-muted)', marginTop: 4 }}>
              Cumulative verified run cost
            </div>
          </div>
        </section>
      )}

      {/* CRM Lead Pipeline */}
      <section>
        <h2 style={{ margin: '0 0 12px', fontSize: 18, color: 'var(--color-navy)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Users size={18} color="var(--color-primary)" /> CRM Lead Pipeline ({leads.length})
        </h2>
        <div className="card table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Company & Contact</th>
                <th>Country</th>
                <th>AI Score</th>
                <th>Est. Budget</th>
                <th>Stage</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((l) => (
                <tr key={l.id}>
                  <td>
                    <div style={{ fontWeight: 600, color: 'var(--color-navy)' }}>{l.company}</div>
                    <div style={{ fontSize: 12, color: 'var(--color-muted)' }}>{l.name} ({l.email})</div>
                  </td>
                  <td>{l.country}</td>
                  <td><span className="badge badge-success">{l.aiQualificationScore}/100</span></td>
                  <td className="tabular-nums">{formatMoney(l.estimatedBudgetMinor, l.budgetCurrency)}</td>
                  <td>
                    <select
                      className="select"
                      style={{ padding: '4px 8px', fontSize: 12, width: 'auto' }}
                      value={l.stage}
                      onChange={(e) => updateLeadStage(l.id, e.target.value as LeadStage)}
                    >
                      <option value="new">new</option>
                      <option value="contacted">contacted</option>
                      <option value="qualified">qualified</option>
                      <option value="proposal_sent">proposal_sent</option>
                      <option value="negotiation">negotiation</option>
                      <option value="won">won</option>
                      <option value="lost">lost</option>
                    </select>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{ padding: '5px 10px', fontSize: 12 }}
                      onClick={() => generateProposalFromLead(l)}
                    >
                      Draft Proposal
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Proposals & Integrations */}
      <div className="grid-responsive grid-responsive-2">
        <section className="card">
          <h2 style={{ margin: '0 0 12px', fontSize: 17, color: 'var(--color-navy)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <FileText size={17} color="var(--color-primary)" /> Versioned Proposals ({proposals.length})
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {proposals.map((p) => (
              <div key={p.id} style={{ border: '1px solid var(--color-border)', borderRadius: 10, padding: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ fontSize: 14 }}>{p.title}</strong>
                  <span className={`badge ${p.status === 'approved' ? 'badge-success' : 'badge-warning'}`}>{p.status}</span>
                </div>
                <div style={{ fontSize: 12, color: 'var(--color-muted)', marginTop: 4 }}>
                  v{p.version} • {p.clientName} • {formatMoney(p.totalMinor, p.currency)}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="card">
          <h2 style={{ margin: '0 0 12px', fontSize: 17, color: 'var(--color-navy)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Plug size={17} color="var(--color-primary)" /> Integration Center (M10)
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {integrations.map((int) => (
              <div key={int.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 10px', border: '1px solid var(--color-border)', borderRadius: 8 }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{int.provider}</div>
                  <div style={{ fontSize: 11, color: 'var(--color-muted)' }}>{int.scopes.join(', ')}</div>
                </div>
                <span className={`badge ${int.status === 'connected' ? 'badge-success' : 'badge-warning'}`}>
                  {int.status}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Append-Only Audit Log */}
      <section className="card">
        <h2 style={{ margin: '0 0 12px', fontSize: 17, color: 'var(--color-navy)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Activity size={17} color="var(--color-primary)" /> Append-Only Governance Audit Log
        </h2>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Timestamp (UTC)</th>
                <th>Actor</th>
                <th>Action</th>
                <th>Resource</th>
              </tr>
            </thead>
            <tbody>
              {audits.slice(0, 10).map((a) => (
                <tr key={a.id}>
                  <td className="mono" style={{ fontSize: 12 }}>{a.createdAt}</td>
                  <td>{a.actorName}</td>
                  <td><span className="badge">{a.action}</span></td>
                  <td className="mono" style={{ fontSize: 12 }}>{a.resourceType}:{a.resourceId}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
