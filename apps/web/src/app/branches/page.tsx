'use client';

import React, { useEffect, useState } from 'react';
import { AuthUser, BranchOffice, Project, Task } from '@agency/types';
import { Building, CheckSquare, ShieldCheck, TrendingUp, Users } from 'lucide-react';
import { apiFetch, formatMoney } from '../../lib/api';

export default function MultipleBranchesDashboardPage() {
  const [me, setMe] = useState<AuthUser | null>(null);
  const [branches, setBranches] = useState<BranchOffice[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadAll = async () => {
    try {
      const [u, br, pr, tk] = await Promise.all([
        apiFetch<AuthUser>('/users/me'),
        apiFetch<BranchOffice[]>('/branches'),
        apiFetch<Project[]>('/projects'),
        apiFetch<Task[]>('/tasks'),
      ]);
      if (u.success && u.data) setMe(u.data);
      if (br.success && br.data) setBranches(br.data);
      if (pr.success && pr.data) setProjects(pr.data);
      if (tk.success && tk.data) setTasks(tk.data);
    } catch {
      // ignore if API offline
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleBoostAchieved = async (branch: BranchOffice) => {
    const nextAchieved = branch.monthlyAchievedMinor + 5000000;
    const res = await apiFetch<BranchOffice>(`/branches/${branch.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ monthlyAchievedMinor: nextAchieved }),
    });
    if (res.success) {
      setFeedback(`Updated revenue milestone for ${branch.code}!`);
      loadAll();
    }
  };

  return (
    <div className="container-page" style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
        <div>
          <span className="badge"><Building size={13} /> Multi-Branch Operations Console</span>
          <h1 style={{ margin: '8px 0 4px', fontSize: 28, color: 'var(--color-navy)' }}>
            {me?.branchName ? `${me.branchName} — Branch Dashboard` : 'Multiple Branches Operations'}
          </h1>
          <p style={{ margin: 0, fontSize: 14, color: 'var(--color-muted)' }}>
            {me?.role === 'branch_manager'
              ? `Strictly isolated to your assigned branch (${me.branchId}). Manage local targets, projects & delivery tasks.`
              : 'View and manage individual regional branch workspaces, targets, and active delivery pipelines.'}
          </p>
        </div>
        {feedback && <span className="badge badge-success">{feedback}</span>}
      </div>

      {/* Assigned Branch(es) */}
      <section className="grid-responsive grid-responsive-2">
        {branches.map((b) => {
          const pct = b.monthlyTargetMinor > 0 ? Math.min(Math.round((b.monthlyAchievedMinor / b.monthlyTargetMinor) * 100), 100) : 0;
          return (
            <div key={b.id} className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="badge mono">{b.code} • {b.city}</span>
                <span className="badge badge-success"><ShieldCheck size={12} /> {b.slaScorePercent}% SLA</span>
              </div>
              <h2 style={{ margin: 0, fontSize: 20, color: 'var(--color-navy)' }}>{b.name}</h2>
              <div style={{ fontSize: 13, color: 'var(--color-muted)' }}>
                Manager: <strong>{b.managerName}</strong> ({b.managerEmail})
              </div>
              <div className="grid-responsive grid-responsive-3">
                <div className="card" style={{ padding: 12 }}>
                  <div style={{ fontSize: 11, color: 'var(--color-muted)' }}><Users size={12} /> Staff</div>
                  <strong style={{ fontSize: 18, color: 'var(--color-navy)' }}>{b.staffCount}</strong>
                </div>
                <div className="card" style={{ padding: 12 }}>
                  <div style={{ fontSize: 11, color: 'var(--color-muted)' }}><TrendingUp size={12} /> Projects</div>
                  <strong style={{ fontSize: 18, color: 'var(--color-primary)' }}>{b.activeProjectsCount}</strong>
                </div>
                <div className="card" style={{ padding: 12 }}>
                  <div style={{ fontSize: 11, color: 'var(--color-muted)' }}>Target %</div>
                  <strong style={{ fontSize: 18, color: 'var(--color-success)' }}>{pct}%</strong>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <div style={{ fontSize: 13 }}>
                  Achieved: <strong>{formatMoney(b.monthlyAchievedMinor, b.currency)}</strong> / {formatMoney(b.monthlyTargetMinor, b.currency)}
                </div>
                <button type="button" className="btn btn-primary" style={{ fontSize: 12, padding: '7px 12px' }} onClick={() => handleBoostAchieved(b)}>
                  Log Milestone Revenue
                </button>
              </div>
            </div>
          );
        })}
      </section>

      {/* Branch Projects & Tasks */}
      <div className="grid-responsive grid-responsive-2">
        <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h2 style={{ margin: 0, fontSize: 17, color: 'var(--color-navy)' }}>Branch Projects ({projects.length})</h2>
          {projects.map((p) => (
            <div key={p.id} style={{ border: '1px solid var(--color-border)', borderRadius: 10, padding: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <strong style={{ fontSize: 14, color: 'var(--color-navy)' }}>{p.name}</strong>
                <span className="badge badge-success">{p.progressPercent}%</span>
              </div>
              <div style={{ fontSize: 12, color: 'var(--color-muted)', marginTop: 4 }}>{p.clientName} • Target: {p.targetDeliveryDate}</div>
            </div>
          ))}
        </section>

        <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h2 style={{ margin: 0, fontSize: 17, color: 'var(--color-navy)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <CheckSquare size={17} color="var(--color-primary)" /> Active Delivery Tasks ({tasks.length})
          </h2>
          {tasks.map((t) => (
            <div key={t.id} style={{ border: '1px solid var(--color-border)', borderRadius: 10, padding: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                <strong style={{ fontSize: 13.5, color: 'var(--color-navy)' }}>{t.title}</strong>
                <span className="badge">{t.status}</span>
              </div>
              <div style={{ fontSize: 12, color: 'var(--color-muted)', marginTop: 4 }}>{t.department} • {t.assigneeName}</div>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
