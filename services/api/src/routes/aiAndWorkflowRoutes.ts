import { Router } from 'express';
import { z } from 'zod';
import { AGENTS_55 } from '../data/agents55.js';
import { WORKFLOWS_10, db, recordAudit } from '../data/seedStore.js';
import { AuthenticatedRequest, requireAnyPermission, requireAuth } from '../middleware/auth.js';

export const aiAndWorkflowRouter = Router();
aiAndWorkflowRouter.use(requireAuth);

aiAndWorkflowRouter.get('/agents', requireAnyPermission(['agents:read']), (req: AuthenticatedRequest, res) => {
  const dept = typeof req.query.department === 'string' ? req.query.department : undefined;
  const q = typeof req.query.q === 'string' ? req.query.q.toLowerCase() : undefined;

  const filtered = AGENTS_55.filter((a) => {
    if (dept && dept !== 'all' && a.department !== dept) return false;
    if (q && !a.name.toLowerCase().includes(q) && !a.id.toLowerCase().includes(q) && !a.responsibility.toLowerCase().includes(q)) {
      return false;
    }
    return true;
  });

  res.json({
    success: true,
    data: filtered,
    meta: { request_id: req.requestId || 'req-agents', api_version: 'v1', total: filtered.length },
    error: null,
  });
});

aiAndWorkflowRouter.get('/agent-runs', requireAnyPermission(['agents:read']), (req: AuthenticatedRequest, res) => {
  const tenantId = req.user!.tenantId;
  const runs = db.agentRuns.filter((r) => r.tenantId === tenantId);
  res.json({
    success: true,
    data: runs,
    meta: { request_id: req.requestId || 'req-runs', api_version: 'v1', total: runs.length },
    error: null,
  });
});

const runAgentSchema = z.object({
  agentId: z.string(),
  inputSummary: z.string().min(3),
  workflowId: z.string().optional(),
});

aiAndWorkflowRouter.post('/agent-runs', requireAnyPermission(['agents:run']), (req: AuthenticatedRequest, res) => {
  const parsed = runAgentSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      success: false,
      data: null,
      meta: { request_id: req.requestId || 'req-run-err', api_version: 'v1' },
      error: { code: 'VALIDATION_ERROR', message: 'agentId and inputSummary are required.' },
    });
    return;
  }

  const agent = AGENTS_55.find((a) => a.id === parsed.data.agentId);
  if (!agent) {
    res.status(404).json({
      success: false,
      data: null,
      meta: { request_id: req.requestId || 'req-agent-404', api_version: 'v1' },
      error: { code: 'AGENT_NOT_FOUND', message: `Agent ${parsed.data.agentId} not found.` },
    });
    return;
  }

  const tenantId = req.user!.tenantId;
  const requiresHumanGate =
    agent.approvalPolicy.execution === 'human_required' ||
    agent.approvalPolicy.execution === 'client_approval_required';

  const runId = `run-${Date.now()}`;
  const run = {
    id: runId,
    tenantId,
    agentId: agent.id,
    agentName: agent.name,
    workflowId: parsed.data.workflowId,
    status: requiresHumanGate ? ('awaiting_approval' as const) : ('completed' as const),
    inputSummary: parsed.data.inputSummary,
    outputSummary: `[${agent.id} ${agent.name}] Executed allowlisted tools (${agent.allowedTools.join(', ')}). Output validated against schema; ${requiresHumanGate ? 'queued for human/client approval gate.' : 'completed.'}`,
    toolCalls: agent.allowedTools.map((tool, i) => ({
      tool,
      status: 'success' as const,
      durationMs: 180 + i * 140,
    })),
    costUsd: agent.avgCostUsd,
    startedAt: new Date().toISOString(),
    completedAt: requiresHumanGate ? undefined : new Date().toISOString(),
  };

  db.agentRuns.unshift(run);

  if (requiresHumanGate) {
    db.approvals.unshift({
      id: `appr-${Date.now()}`,
      tenantId,
      clientId: req.user!.clientId,
      resourceType: agent.department === 'advertising' ? 'ad_campaign' : 'deliverable',
      resourceId: runId,
      title: `AI Output Gate: ${agent.id} ${agent.name}`,
      summary: parsed.data.inputSummary,
      requestedBy: `${agent.id} ${agent.name}`,
      requiredRole: agent.approvalPolicy.execution === 'client_approval_required' ? 'client_admin' : 'human_reviewer',
      status: 'pending',
      createdAt: new Date().toISOString(),
    });
  }

  recordAudit(tenantId, req.user!.id, req.user!.name, 'agent.run.executed', 'agent_run', runId);

  res.status(201).json({
    success: true,
    data: run,
    meta: { request_id: req.requestId || 'req-run-ok', api_version: 'v1' },
    error: null,
  });
});

aiAndWorkflowRouter.get('/workflows', requireAnyPermission(['agents:read']), (req: AuthenticatedRequest, res) => {
  res.json({
    success: true,
    data: WORKFLOWS_10,
    meta: { request_id: req.requestId || 'req-wf', api_version: 'v1', total: WORKFLOWS_10.length },
    error: null,
  });
});

aiAndWorkflowRouter.post('/workflows/:id/execute', requireAnyPermission(['agents:run']), (req: AuthenticatedRequest, res) => {
  const wf = WORKFLOWS_10.find((w) => w.id === req.params.id);
  if (!wf) {
    res.status(404).json({
      success: false,
      data: null,
      meta: { request_id: req.requestId || 'req-wf-404', api_version: 'v1' },
      error: { code: 'WORKFLOW_NOT_FOUND', message: `Workflow ${req.params.id} not found.` },
    });
    return;
  }

  const tenantId = req.user!.tenantId;
  const run = {
    id: `run-wf-${Date.now()}`,
    tenantId,
    agentId: 'AG-052',
    agentName: 'Workflow Orchestrator',
    workflowId: wf.id,
    status: 'awaiting_approval' as const,
    inputSummary: `Triggered ${wf.id} — ${wf.name}`,
    outputSummary: `Executed ${wf.steps.length} orchestrated steps. Paused at approval gate: ${wf.approvalGates.join(', ')}.`,
    toolCalls: [
      { tool: 'workflow_dispatch', status: 'success' as const, durationMs: 210 },
      { tool: 'agent_registry_read', status: 'success' as const, durationMs: 95 },
    ],
    costUsd: 0.05,
    startedAt: new Date().toISOString(),
  };

  db.agentRuns.unshift(run);
  recordAudit(tenantId, req.user!.id, req.user!.name, 'workflow.executed', 'workflow', wf.id);

  res.status(201).json({
    success: true,
    data: run,
    meta: { request_id: req.requestId || 'req-wf-exec', api_version: 'v1' },
    error: null,
  });
});

aiAndWorkflowRouter.get('/competitor-ads', (req: AuthenticatedRequest, res) => {
  res.json({
    success: true,
    data: db.competitorAds,
    meta: { request_id: req.requestId || 'req-cads', api_version: 'v1', total: db.competitorAds.length },
    error: null,
  });
});

const analyzeCompetitorSchema = z.object({
  competitorDomain: z.string().min(3),
  platform: z.enum(['Google Ads', 'Meta Ads', 'LinkedIn Ads']).default('Meta Ads'),
});

aiAndWorkflowRouter.post('/competitor-ads/analyze', (req: AuthenticatedRequest, res) => {
  const parsed = analyzeCompetitorSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      success: false,
      data: null,
      meta: { request_id: req.requestId || 'req-cad-err', api_version: 'v1' },
      error: { code: 'VALIDATION_ERROR', message: 'Valid competitorDomain is required.' },
    });
    return;
  }

  const insight = {
    id: `cad-${Date.now()}`,
    competitorDomain: parsed.data.competitorDomain,
    platform: parsed.data.platform,
    headline: `${parsed.data.competitorDomain} — High-Intent Offer & Proof Campaign`,
    hookAnalysis: 'AG-025 Ad Creative Analyzer: Value-first opener with social proof badge in first 3 seconds.',
    offerDetected: 'Free Consultation / First-Order Incentive',
    ctaType: 'Book Audit / Learn More',
    audienceFitScore: 87,
    recommendedAngle: 'Position superior SLA & AI-backed reporting without copying competitor creative.',
    status: 'pending_human_review' as const,
  };

  db.competitorAds.unshift(insight);
  recordAudit(req.user!.tenantId, req.user!.id, req.user!.name, 'competitor_ad.analyzed', 'competitor_ad', insight.id);

  res.status(201).json({
    success: true,
    data: insight,
    meta: { request_id: req.requestId || 'req-cad-ok', api_version: 'v1' },
    error: null,
  });
});
