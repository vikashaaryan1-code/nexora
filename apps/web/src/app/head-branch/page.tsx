'use client';

import React, { useEffect, useState } from 'react';
import { ApprovalItem, BranchOffice, CurrencyCode, Lead } from '@agency/types';
import { Building2, CheckCircle2, Globe2, PlusCircle, ShieldCheck, TrendingUp, Users } from 'lucide-react';
import { apiFetch, formatMoney } from '../../lib/api';

export default function HeadBranchDashboardPage() {
  const [branches, setBranches] = useState<BranchOffice[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [approvals, setApprovals] = useState<ApprovalItem[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('IN');
  const [currency, setCurrency] = useState<CurrencyCode>('INR');
  const [managerName, setManagerName] = useState('');
  const [managerEmail, setManagerEmail] = useState('');

  const loadAll = async () => {
    try {
      const [br, ld, ap] = await Promise.all([
        apiFetch<BranchOffice[]>('/branches'),
        apiFetch<Lead[]>('/leads'),
        apiFetch<ApprovalItem[]>('/approvals'),
      ]);
      if (br.success && br.data) setBranches(br.data);
      if (ld.success && ld.data) setLeads(ld.data);
      if (ap.success && ap.data) setApprovals(ap.data);
    } catch {
      // ignore if API offline
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleCreateBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch<BranchOffice>('/branches', {
      method: 'POST',
      body: JSON.stringify({
        code,
        name,
        city,
        country,
        currency,
        managerName,
        managerEmail,
      }),
    });
    if (res.success && res.data) {
      setFeedback(`New Branch ${res.data.code} (${res.data.name}) launched!`);
      setCode('');
      setName('');
      setCity('');
      setManagerName('');
      setManagerEmail('');
      loadAll();
    } else {
      setFeedback(res.error?.message || 'Could not create branch.');
    }
  };

  const handleApprove = async (id: string) => {
    const res = await apiFetch(`/approvals/${id}/decision`, {
      method: 'POST',
      body: JSON.stringify({ decision: 'approved' }),
    });
    if (res.success) {
      setFeedback(`HQ Approved ${id}`);
      loadAll();
    }
  };

  const totalStaff = branches.reduce((s, b) => s + b.staffCount, 0);
  const totalProjects = branches.reduce((s, b) => s + b.activeProjectsCount, 0);
  const avgSla = branches.length
    ? (branches.reduce((s, b) => s + b.slaScorePercent, 0) / branches.length).toFixed(1)
    : '99.0';

  return (
    <div className="container-page" style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
        <div>
          <span className="badge badge-success"><Building2 size={13} /> Head Branch Command (HQ)</span>
          <h1 style={{ margin: '8px 0 4px', fontSize: 28, color: 'var(--color-navy)' }}>
            Head Branch & Regional Network Dashboard
          </h1>
          <p style={{ margin: 0, fontSize: 14, color: 'var(--color-muted)' }}>
            Oversee all global & domestic branches, SLA targets, branch expansion, and executive approvals.
          </p>
        </div>
        {feedback && <span className="badge badge-success">{feedback}</span>}
      </div>

      {/* HQ KPIs */}
      <section className="grid-responsive grid-responsive-2 grid-responsive-4">
        <div className="card">
          <div style={{ fontSize: 12, color: 'var(--color-muted)' }}>Active Branches</div>
          <div className="tabular-nums" style={{ fontSize: 26, fontWeight: 800, color: 'var(--color-navy)', marginTop: 4 }}>
            {branches.length}
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--color-primary)', marginTop: 4 }}>Mumbai HQ + Global Pods</div>
        </div>
        <div className="card">
          <div style={{ fontSize: 12, color: 'var(--color-muted)' }}>Total Branch Workforce</div>
          <div className="tabular-nums" style={{ fontSize: 26, fontWeight: 800, color: 'var(--color-navy)', marginTop: 4 }}>
            {totalStaff}
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--color-muted)', marginTop: 4 }}>Strategists, Devs & AI Ops</div>
        </div>
        <div className="card">
          <div style={{ fontSize: 12, color: 'var(--color-muted)' }}>Active Branch Projects</div>
          <div className="tabular-nums" style={{ fontSize: 26, fontWeight: 800, color: 'var(--color-primary)', marginTop: 4 }}>
            {totalProjects}
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--color-muted)', marginTop: 4 }}>Open CRM Leads: {leads.length}</div>
        </div>
        <div className="card">
          <div style={{ fontSize: 12, color: 'var(--color-muted)' }}>Network SLA Score</div>
          <div className="tabular-nums" style={{ fontSize: 26, fontWeight: 800, color: 'var(--color-success)', marginTop: 4 }}>
            {avgSla}%
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--color-muted)', marginTop: 4 }}>Enterprise Delivery Standard</div>
        </div>
      </section>

      {/* Branch Network Grid */}
      <section>
        <h2 style={{ margin: '0 0 12px', fontSize: 18, color: 'var(--color-navy)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Globe2 size={18} color="var(--color-primary)" /> Regional Branches Performance ({branches.length})
        </h2>
        <div className="grid-responsive grid-responsive-2 grid-responsive-3">
          {branches.map((b) => {
            const pct = b.monthlyTargetMinor > 0 ? Math.min(Math.round((b.monthlyAchievedMinor / b.monthlyTargetMinor) * 100), 100) : 0;
            return (
              <div key={b.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="badge mono">{b.code}</span>
                  <span className={`badge ${b.status === 'active' ? 'badge-success' : 'badge-warning'}`}>{b.status}</span>
                </div>
                <div>
                  <h3 style={{ margin: '0 0 2px', fontSize: 16, color: 'var(--color-navy)' }}>{b.name}</h3>
                  <div style={{ fontSize: 12.5, color: 'var(--color-muted)' }}>{b.city}, {b.country} • Manager: <strong>{b.managerName}</strong></div>
                </div>
                <div style={{ background: 'var(--color-canvas)', borderRadius: 999, height: 8, overflow: 'hidden' }}>
                  <div style={{ width: `${pct}%`, height: '100%', background: 'var(--color-primary)' }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 600 }}>
                  <span>Achieved: {formatMoney(b.monthlyAchievedMinor, b.currency)}</span>
                  <span>{pct}% of Target</span>
                </div>
                <div style={{ fontSize: 12, color: 'var(--color-muted)', display: 'flex', justifyContent: 'space-between' }}>
                  <span><Users size={12} style={{ verticalAlign: 'middle' }} /> {b.staffCount} Staff</span>
                  <span><TrendingUp size={12} style={{ verticalAlign: 'middle' }} /> {b.activeProjectsCount} Projects</span>
                  <span><ShieldCheck size={12} style={{ verticalAlign: 'middle' }} /> {b.slaScorePercent}% SLA</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Launch New Branch + HQ Approvals */}
      <div className="grid-responsive grid-responsive-2">
        <section className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 style={{ margin: 0, fontSize: 18, color: 'var(--color-navy)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <PlusCircle size={18} color="var(--color-primary)" /> Launch New Regional Branch
          </h2>
          <form onSubmit={handleCreateBranch} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="grid-responsive grid-responsive-2">
              <input className="input" required placeholder="Branch Code (e.g. BR-PUN)" value={code} onChange={(e) => setCode(e.target.value)} />
              <input className="input" required placeholder="City (e.g. Pune)" value={city} onChange={(e) => setCity(e.target.value)} />
            </div>
            <input className="input" required placeholder="Branch Name (e.g. Pune Performance Hub)" value={name} onChange={(e) => setName(e.target.value)} />
            <div className="grid-responsive grid-responsive-2">
              <input className="input" required placeholder="Branch Manager Name" value={managerName} onChange={(e) => setManagerName(e.target.value)} />
              <input className="input" type="email" required placeholder="Manager Email" value={managerEmail} onChange={(e) => setManagerEmail(e.target.value)} />
            </div>
            <div className="grid-responsive grid-responsive-2">
              <select className="select" value={country} onChange={(e) => setCountry(e.target.value)}>
                <option value="IN">India</option>
                <option value="UAE">UAE</option>
                <option value="UK">UK</option>
                <option value="US">USA</option>
                <option value="EU">EU</option>
              </select>
              <select className="select" value={currency} onChange={(e) => setCurrency(e.target.value as CurrencyCode)}>
                <option value="INR">INR</option>
                <option value="AED">AED</option>
                <option value="GBP">GBP</option>
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
              </select>
            </div>
            <button type="submit" className="btn btn-primary">Provision New Branch</button>
          </form>
        </section>

        <section className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 style={{ margin: 0, fontSize: 18, color: 'var(--color-navy)' }}>
            HQ Commercial & Campaign Approvals ({approvals.filter((a) => a.status === 'pending').length} Pending)
          </h2>
          {approvals.slice(0, 5).map((a) => (
            <div key={a.id} className="card" style={{ padding: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--color-navy)' }}>{a.title}</div>
                <div style={{ fontSize: 12, color: 'var(--color-muted)' }}>{a.summary}</div>
              </div>
              {a.status === 'pending' ? (
                <button type="button" className="btn btn-primary" style={{ padding: '6px 10px', fontSize: 12 }} onClick={() => handleApprove(a.id)}>
                  <CheckCircle2 size={14} /> Approve
                </button>
              ) : (
                <span className="badge badge-success">{a.status}</span>
              )}
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
