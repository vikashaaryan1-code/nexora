'use client';

import React, { useEffect, useState } from 'react';
import { AgentDefinition, AgentRun, CompetitorAdInsight, WorkflowDefinition } from '@agency/types';
import { Bot, Play, Search, Shield, Target, Workflow } from 'lucide-react';
import { apiFetch } from '../../lib/api';

interface AutonomousStatus {
  active24x7: boolean;
  cadence: string;
  totalCyclesCompleted: number;
  latestCycle: {
    cycleId: string;
    executedAt: string;
    seoScore: number;
    aioScore: number;
    geoScore: number;
    pagesCrawled: number;
    agentsExecuted: string[];
    topKeywords: Array<{ keyword: string; position: number; trend: string }>;
    generatedSocialPosts: Array<{
      platform: string;
      headline: string;
      promoCode: string;
      scheduledFor: string;
    }>;
    summary: string;
  };
}

export default function AIConsolePage() {
  const [agents, setAgents] = useState<AgentDefinition[]>([]);
  const [runs, setRuns] = useState<AgentRun[]>([]);
  const [workflows, setWorkflows] = useState<WorkflowDefinition[]>([]);
  const [competitorAds, setCompetitorAds] = useState<CompetitorAdInsight[]>([]);
  const [autoGrowth, setAutoGrowth] = useState<AutonomousStatus | null>(null);
  const [deptFilter, setDeptFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [competitorDomain, setCompetitorDomain] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadAll = async () => {
    try {
      const [ag, rn, wf, ca, gs] = await Promise.all([
        apiFetch<AgentDefinition[]>('/agents'),
        apiFetch<AgentRun[]>('/agent-runs'),
        apiFetch<WorkflowDefinition[]>('/workflows'),
        apiFetch<CompetitorAdInsight[]>('/competitor-ads'),
        apiFetch<AutonomousStatus>('/growth/autonomous/status', {}, false),
      ]);
      if (ag.success && ag.data) setAgents(ag.data);
      if (rn.success && rn.data) setRuns(rn.data);
      if (wf.success && wf.data) setWorkflows(wf.data);
      if (ca.success && ca.data) setCompetitorAds(ca.data);
      if (gs.success && gs.data) setAutoGrowth(gs.data);
    } catch {
      // ignore if API offline
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleRunAgent = async (agent: AgentDefinition) => {
    const res = await apiFetch<AgentRun>('/agent-runs', {
      method: 'POST',
      body: JSON.stringify({
        agentId: agent.id,
        inputSummary: `On-demand execution of ${agent.id} (${agent.name}) for tenant workspace`,
      }),
    });
    if (res.success && res.data) {
      setFeedback(`Triggered ${agent.id} (${agent.name}) -> Status: ${res.data.status}`);
      loadAll();
    }
  };

  const handleRunWorkflow = async (wf: WorkflowDefinition) => {
    const res = await apiFetch<AgentRun>(`/workflows/${wf.id}/execute`, { method: 'POST' });
    if (res.success) {
      setFeedback(`Workflow ${wf.id} (${wf.name}) dispatched to orchestrator.`);
      loadAll();
    }
  };

  const handleAnalyzeCompetitor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!competitorDomain.trim()) return;
    const res = await apiFetch<CompetitorAdInsight>('/competitor-ads/analyze', {
      method: 'POST',
      body: JSON.stringify({ competitorDomain, platform: 'Meta Ads' }),
    });
    if (res.success) {
      setCompetitorDomain('');
      setFeedback(`WF-03 analyzed ${competitorDomain} -> queued for human review.`);
      loadAll();
    }
  };

  const handleRunDailyAutonomous = async () => {
    const res = await apiFetch('/growth/autonomous/run', { method: 'POST' });
    if (res.success) {
      setFeedback('Executed 6-Agent Autonomous SEO/AIO/GEO/Social Cycle!');
      loadAll();
    }
  };

  const filteredAgents = agents.filter((a) => {
    if (deptFilter !== 'all' && a.department !== deptFilter) return false;
    if (search && !a.name.toLowerCase().includes(search.toLowerCase()) && !a.id.toLowerCase().includes(search.toLowerCase())) {
      return false;
    }
    return true;
  });

  const departments = Array.from(new Set(agents.map((a) => a.department)));

  return (
    <div className="container-page" style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
        <div>
          <h1 style={{ margin: '0 0 6px', fontSize: 28, color: 'var(--color-navy)' }}>
            AI Workforce Console (55 Specialist Agents)
          </h1>
          <p style={{ margin: 0, fontSize: 14, color: 'var(--color-muted)' }}>
            M11 & Section 8: Allowlisted tools, budget caps, approval gates, and WF-01..WF-10 orchestration.
          </p>
        </div>
        {feedback && <span className="badge badge-success">{feedback}</span>}
      </div>

      {/* Autonomous 24/7 Daily SEO, AIO, GEO & Social Engine */}
      {autoGrowth && (
        <section className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 14, border: '1px solid var(--color-primary)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
            <div>
              <span className="badge badge-success">24/7 AUTONOMOUS SCHEDULER ACTIVE • {autoGrowth.cadence}</span>
              <h2 style={{ margin: '6px 0 2px', fontSize: 19, color: 'var(--color-navy)' }}>
                Self-Optimizing SEO, AIO, GEO &amp; Social Media Engine (6 Agents)
              </h2>
              <div style={{ fontSize: 12.5, color: 'var(--color-muted)' }}>{autoGrowth.latestCycle.summary}</div>
            </div>
            <button type="button" className="btn btn-primary" onClick={handleRunDailyAutonomous}>
              <Play size={14} /> Run Daily Growth Cycle Now
            </button>
          </div>

          <div className="grid-responsive grid-responsive-2 grid-responsive-4">
            <div className="card" style={{ padding: 12 }}>
              <div style={{ fontSize: 11, color: 'var(--color-muted)' }}>Technical SEO</div>
              <strong style={{ fontSize: 22, color: 'var(--color-navy)' }}>{autoGrowth.latestCycle.seoScore}/100</strong>
            </div>
            <div className="card" style={{ padding: 12 }}>
              <div style={{ fontSize: 11, color: 'var(--color-muted)' }}>AIO / AEO Citation</div>
              <strong style={{ fontSize: 22, color: 'var(--color-primary)' }}>{autoGrowth.latestCycle.aioScore}/100</strong>
            </div>
            <div className="card" style={{ padding: 12 }}>
              <div style={{ fontSize: 11, color: 'var(--color-muted)' }}>GEO Entity Score</div>
              <strong style={{ fontSize: 22, color: 'var(--color-success)' }}>{autoGrowth.latestCycle.geoScore}/100</strong>
            </div>
            <div className="card" style={{ padding: 12 }}>
              <div style={{ fontSize: 11, color: 'var(--color-muted)' }}>Daily Cycles Run</div>
              <strong style={{ fontSize: 22, color: 'var(--color-navy)' }}>{autoGrowth.totalCyclesCompleted}</strong>
            </div>
          </div>

          <div className="grid-responsive grid-responsive-2">
            <div className="card" style={{ padding: 14 }}>
              <strong style={{ fontSize: 13.5, color: 'var(--color-navy)' }}>#1 Rank Keyword Tracking</strong>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8 }}>
                {autoGrowth.latestCycle.topKeywords.map((kw) => (
                  <div key={kw.keyword} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
                    <span>{kw.keyword}</span>
                    <span className="badge badge-success">Rank #{kw.position} ({kw.trend})</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="card" style={{ padding: 14 }}>
              <strong style={{ fontSize: 13.5, color: 'var(--color-navy)' }}>Auto-Queued Daily Social Campaigns</strong>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8 }}>
                {autoGrowth.latestCycle.generatedSocialPosts.map((sp) => (
                  <div key={sp.platform} style={{ fontSize: 12, borderBottom: '1px solid var(--color-border)', paddingBottom: 4 }}>
                    <strong style={{ color: 'var(--color-primary)' }}>{sp.platform}</strong> ({sp.scheduledFor}) — {sp.headline}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Competitor Ads Intelligence Engine (WF-03) */}
      <section className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Target size={19} color="var(--color-primary)" />
          <h2 style={{ margin: 0, fontSize: 18, color: 'var(--color-navy)' }}>
            Competitor Ads Intelligence Engine (WF-03)
          </h2>
        </div>
        <form onSubmit={handleAnalyzeCompetitor} style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <input
            className="input"
            style={{ flex: '1 1 260px' }}
            placeholder="Enter competitor domain (e.g. brandcompetitor.com)"
            value={competitorDomain}
            onChange={(e) => setCompetitorDomain(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">
            Run AG-024 & AG-025 Analysis
          </button>
        </form>
        <div className="grid-responsive grid-responsive-2">
          {competitorAds.map((c) => (
            <div key={c.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="badge">{c.platform}</span>
                <span className="badge badge-warning">{c.status}</span>
              </div>
              <strong style={{ fontSize: 14, color: 'var(--color-navy)' }}>{c.competitorDomain} — {c.headline}</strong>
              <span style={{ fontSize: 12, color: 'var(--color-muted)' }}><strong>Hook:</strong> {c.hookAnalysis}</span>
              <span style={{ fontSize: 12, color: 'var(--color-muted)' }}><strong>Offer:</strong> {c.offerDetected} • <strong>Fit:</strong> {c.audienceFitScore}/100</span>
              <span style={{ fontSize: 12, color: 'var(--color-primary)' }}><strong>Angle:</strong> {c.recommendedAngle}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 10 Business Workflows */}
      <section>
        <h2 style={{ margin: '0 0 12px', fontSize: 18, color: 'var(--color-navy)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Workflow size={18} color="var(--color-primary)" /> Orchestrated Business Workflows (WF-01 to WF-10)
        </h2>
        <div className="grid-responsive grid-responsive-2">
          {workflows.map((wf) => (
            <div key={wf.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="badge mono">{wf.id}</span>
                <button
                  type="button"
                  className="btn btn-outline"
                  style={{ padding: '5px 10px', fontSize: 12 }}
                  onClick={() => handleRunWorkflow(wf)}
                >
                  <Play size={13} /> Execute
                </button>
              </div>
              <strong style={{ fontSize: 15, color: 'var(--color-navy)' }}>{wf.name}</strong>
              <p style={{ margin: 0, fontSize: 12, color: 'var(--color-muted)' }}>{wf.description}</p>
              <div style={{ fontSize: 11, color: 'var(--color-navy)' }}>
                <strong>Approval Gates:</strong> {wf.approvalGates.join(', ')}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 55-Agent Registry */}
      <section>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12, marginBottom: 12 }}>
          <h2 style={{ margin: 0, fontSize: 18, color: 'var(--color-navy)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Bot size={18} color="var(--color-primary)" /> Production Agent Registry ({filteredAgents.length}/55)
          </h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <div style={{ position: 'relative', minWidth: 220 }}>
              <Search size={14} style={{ position: 'absolute', left: 10, top: 12, color: 'var(--color-muted)' }} />
              <input
                className="input"
                style={{ paddingLeft: 30 }}
                placeholder="Search AG-001..AG-055..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              className="select"
              style={{ width: 'auto' }}
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
            >
              <option value="all">All Departments</option>
              {departments.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid-responsive grid-responsive-2 grid-responsive-3">
          {filteredAgents.map((a) => (
            <div key={a.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="badge mono">{a.id}</span>
                <span className="badge">{a.department}</span>
              </div>
              <strong style={{ fontSize: 15, color: 'var(--color-navy)' }}>{a.name}</strong>
              <p style={{ margin: 0, fontSize: 12, color: 'var(--color-muted)' }}>{a.responsibility}</p>
              <div style={{ fontSize: 11, color: 'var(--color-muted)' }}>
                Tools: <span className="mono">{a.allowedTools.join(', ')}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', paddingTop: 6 }}>
                <span style={{ fontSize: 11, color: 'var(--color-muted)' }}>
                  <Shield size={11} style={{ verticalAlign: 'middle' }} /> {a.approvalPolicy.execution} • ${a.avgCostUsd}/run
                </span>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ padding: '5px 10px', fontSize: 12 }}
                  onClick={() => handleRunAgent(a)}
                >
                  Run
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Run Inspector */}
      <section className="card">
        <h2 style={{ margin: '0 0 12px', fontSize: 17, color: 'var(--color-navy)' }}>
          Agent Run Inspector ({runs.length})
        </h2>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Run ID</th>
                <th>Agent</th>
                <th>Status</th>
                <th>Summary</th>
                <th>Cost</th>
              </tr>
            </thead>
            <tbody>
              {runs.map((r) => (
                <tr key={r.id}>
                  <td className="mono" style={{ fontSize: 12 }}>{r.id}</td>
                  <td>{r.agentId} {r.agentName}</td>
                  <td>
                    <span className={`badge ${r.status === 'completed' ? 'badge-success' : 'badge-warning'}`}>
                      {r.status}
                    </span>
                  </td>
                  <td style={{ maxWidth: 420, whiteSpace: 'normal', fontSize: 12 }}>{r.outputSummary || r.inputSummary}</td>
                  <td className="tabular-nums">${r.costUsd.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
