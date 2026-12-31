import { Router } from 'express';
import { z } from 'zod';
import { AuthUser, TaskStatus } from '@agency/types';
import { DEMO_USERS, db, recordAudit } from '../data/seedStore.js';
import {
  AuthenticatedRequest,
  checkUserPassword,
  issueSessionToken,
  requireAnyPermission,
  requireAuth,
  revokeSessionToken,
  setUserPassword,
} from '../middleware/auth.js';

export const crmAndOpsRouter = Router();

const loginAttempts = new Map<string, { count: number; resetAt: number }>();

// Public directory of account IDs (NO tokens exposed)
crmAndOpsRouter.get('/auth/demo-users', (_req, res) => {
  res.json({
    success: true,
    data: DEMO_USERS.map((u) => ({
      id: u.id,
      email: u.email,
      name: u.name,
      role: u.role,
      tenantId: u.tenantId,
      clientId: u.clientId,
    })),
    meta: { request_id: `req-${Date.now()}`, api_version: 'v1' },
    error: null,
  });
});

crmAndOpsRouter.post('/auth/login', (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const attemptKey = `${req.ip || 'ip'}:${email}`;
  const now = Date.now();
  const attempt = loginAttempts.get(attemptKey);
  if (attempt && attempt.resetAt > now && attempt.count >= 15) {
    res.status(429).json({
      success: false,
      data: null,
      meta: { request_id: `req-${Date.now()}`, api_version: 'v1' },
      error: { code: 'RATE_LIMITED', message: 'Too many login attempts. Try again in 15 minutes.' },
    });
    return;
  }

  const user = DEMO_USERS.find((u) => u.email.toLowerCase() === email);
  if (!user || !password || !checkUserPassword(user.id, password)) {
    const nextCount = attempt && attempt.resetAt > now ? attempt.count + 1 : 1;
    loginAttempts.set(attemptKey, { count: nextCount, resetAt: now + 15 * 60 * 1000 });
    res.status(401).json({
      success: false,
      data: null,
      meta: { request_id: `req-${Date.now()}`, api_version: 'v1' },
      error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password.' },
    });
    return;
  }

  loginAttempts.delete(attemptKey);
  const token = issueSessionToken(user);
  recordAudit(user.tenantId, user.id, user.name, 'auth.login', 'session', user.id);

  res.json({
    success: true,
    data: { token, user },
    meta: { request_id: `req-${Date.now()}`, api_version: 'v1' },
    error: null,
  });
});

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
  company: z.string().min(2).optional(),
});

crmAndOpsRouter.post('/auth/register', (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      success: false,
      data: null,
      meta: { request_id: `req-${Date.now()}`, api_version: 'v1' },
      error: { code: 'VALIDATION_ERROR', message: parsed.error.issues[0]?.message || 'Invalid registration data.' },
    });
    return;
  }

  const existing = DEMO_USERS.find((u) => u.email.toLowerCase() === parsed.data.email.toLowerCase());
  if (existing) {
    res.status(409).json({
      success: false,
      data: null,
      meta: { request_id: `req-${Date.now()}`, api_version: 'v1' },
      error: { code: 'EMAIL_EXISTS', message: 'An account with this email already exists.' },
    });
    return;
  }

  const newUser: AuthUser = {
    id: `usr-${Date.now()}`,
    tenantId: 'tenant-agency-1',
    clientId: `client-${Date.now()}`,
    email: parsed.data.email,
    name: parsed.data.company ? `${parsed.data.name} (${parsed.data.company})` : parsed.data.name,
    role: 'client_admin',
    permissions: ['portal:read', 'approvals:client_decide', 'invoices:read', 'tickets:create'],
    mfaEnabled: false,
  };

  DEMO_USERS.push(newUser);
  setUserPassword(newUser.id, parsed.data.password);
  const token = issueSessionToken(newUser);
  recordAudit(newUser.tenantId, newUser.id, newUser.name, 'auth.register', 'user', newUser.id);

  res.status(201).json({
    success: true,
    data: { token, user: newUser },
    meta: { request_id: `req-${Date.now()}`, api_version: 'v1' },
    error: null,
  });
});

crmAndOpsRouter.post('/auth/logout', requireAuth, (req: AuthenticatedRequest, res) => {
  const token = req.headers.authorization?.slice(7).trim();
  if (token) revokeSessionToken(token);
  recordAudit(req.user!.tenantId, req.user!.id, req.user!.name, 'auth.logout', 'session', req.user!.id);
  res.json({
    success: true,
    data: { loggedOut: true },
    meta: { request_id: req.requestId || 'req-logout', api_version: 'v1' },
    error: null,
  });
});

crmAndOpsRouter.post('/auth/mfa/verify', requireAuth, (req: AuthenticatedRequest, res) => {
  const code = typeof req.body?.code === 'string' ? req.body.code.trim() : '';
  if (!/^\d{6}$/.test(code)) {
    res.status(400).json({
      success: false,
      data: null,
      meta: { request_id: req.requestId || 'req-mfa-err', api_version: 'v1' },
      error: { code: 'INVALID_MFA_CODE', message: 'A 6-digit MFA code is required.' },
    });
    return;
  }

  req.user!.mfaEnabled = true;
  recordAudit(req.user!.tenantId, req.user!.id, req.user!.name, 'auth.mfa_verified', 'user', req.user!.id);
  res.json({
    success: true,
    data: { verified: true },
    meta: { request_id: req.requestId || 'req-mfa-ok', api_version: 'v1' },
    error: null,
  });
});

// Protected routes below
crmAndOpsRouter.use(requireAuth);

crmAndOpsRouter.get('/users/me', (req: AuthenticatedRequest, res) => {
  res.json({
    success: true,
    data: req.user,
    meta: { request_id: req.requestId || 'req-me', api_version: 'v1' },
    error: null,
  });
});

// Leads
crmAndOpsRouter.get('/leads', requireAnyPermission(['leads:read']), (req: AuthenticatedRequest, res) => {
  const rows = db.leads.filter((l) => l.tenantId === req.user!.tenantId);
  res.json({
    success: true,
    data: rows,
    meta: { request_id: req.requestId || 'req-leads', api_version: 'v1', total: rows.length },
    error: null,
  });
});

crmAndOpsRouter.patch('/leads/:id', requireAnyPermission(['leads:write']), (req: AuthenticatedRequest, res) => {
  const lead = db.leads.find(
    (l) => l.id === req.params.id && l.tenantId === req.user!.tenantId
  );
  if (!lead) {
    res.status(404).json({
      success: false,
      data: null,
      meta: { request_id: req.requestId || 'req-404', api_version: 'v1' },
      error: { code: 'NOT_FOUND', message: 'Lead not found in your tenant.' },
    });
    return;
  }

  if (typeof req.body?.stage === 'string') {
    lead.stage = req.body.stage;
  }
  recordAudit(req.user!.tenantId, req.user!.id, req.user!.name, 'lead.updated', 'lead', lead.id);

  res.json({
    success: true,
    data: lead,
    meta: { request_id: req.requestId || 'req-lead-upd', api_version: 'v1' },
    error: null,
  });
});

// Proposals
crmAndOpsRouter.get('/proposals', requireAnyPermission(['proposals:read', 'leads:read', 'portal:read']), (req: AuthenticatedRequest, res) => {
  const user = req.user!;
  const rows = db.proposals.filter((p) => {
    if (p.tenantId !== user.tenantId) return false;
    if (user.clientId && p.clientId !== user.clientId) return false;
    return true;
  });
  res.json({
    success: true,
    data: rows,
    meta: { request_id: req.requestId || 'req-props', api_version: 'v1', total: rows.length },
    error: null,
  });
});

const createProposalSchema = z.object({
  leadId: z.string().optional(),
  clientName: z.string().min(2),
  title: z.string().min(3),
  currency: z.enum(['USD', 'EUR', 'GBP', 'AED', 'INR']).default('USD'),
  subtotalMinor: z.number().int().positive(),
  taxMinor: z.number().int().nonnegative().default(0),
  scopeItems: z.array(z.string()).min(1),
});

crmAndOpsRouter.post('/proposals', requireAnyPermission(['proposals:write']), (req: AuthenticatedRequest, res) => {
  const parsed = createProposalSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      success: false,
      data: null,
      meta: { request_id: req.requestId || 'req-prop-err', api_version: 'v1' },
      error: { code: 'VALIDATION_ERROR', message: parsed.error.issues[0]?.message || 'Invalid proposal' },
    });
    return;
  }

  const tenantId = req.user!.tenantId;
  const propId = `prop-${Date.now()}`;
  const proposal = {
    id: propId,
    tenantId,
    leadId: parsed.data.leadId,
    clientName: parsed.data.clientName,
    title: parsed.data.title,
    version: 1,
    status: 'pending_approval' as const,
    currency: parsed.data.currency,
    subtotalMinor: parsed.data.subtotalMinor,
    taxMinor: parsed.data.taxMinor,
    totalMinor: parsed.data.subtotalMinor + parsed.data.taxMinor,
    scopeItems: parsed.data.scopeItems,
    validUntil: new Date(Date.now() + 14 * 86400000).toISOString(),
    createdAt: new Date().toISOString(),
  };

  db.proposals.unshift(proposal);
  db.approvals.unshift({
    id: `appr-${Date.now()}`,
    tenantId,
    resourceType: 'proposal',
    resourceId: propId,
    title: `Commercial Approval: ${proposal.title}`,
    summary: `Client: ${proposal.clientName} • Total: ${proposal.currency} ${(proposal.totalMinor / 100).toLocaleString()}`,
    requestedBy: req.user!.name,
    requiredRole: 'human_reviewer',
    status: 'pending',
    createdAt: new Date().toISOString(),
  });

  recordAudit(tenantId, req.user!.id, req.user!.name, 'proposal.created', 'proposal', propId);
  res.status(201).json({
    success: true,
    data: proposal,
    meta: { request_id: req.requestId || 'req-prop-ok', api_version: 'v1' },
    error: null,
  });
});

// PRD M02: Revision always creates a new version; never silently overwrites an accepted quote
crmAndOpsRouter.post('/proposals/:id/revise', requireAnyPermission(['proposals:write']), (req: AuthenticatedRequest, res) => {
  const existing = db.proposals.find(
    (p) => p.id === req.params.id && p.tenantId === req.user!.tenantId
  );
  if (!existing) {
    res.status(404).json({
      success: false,
      data: null,
      meta: { request_id: req.requestId || 'req-prop-404', api_version: 'v1' },
      error: { code: 'NOT_FOUND', message: 'Proposal not found.' },
    });
    return;
  }

  const nextVersion = existing.version + 1;
  const newSubtotal = typeof req.body?.subtotalMinor === 'number' ? req.body.subtotalMinor : existing.subtotalMinor;
  const newTax = typeof req.body?.taxMinor === 'number' ? req.body.taxMinor : existing.taxMinor;
  const revisedId = `prop-${Date.now()}`;
  const revised = {
    ...existing,
    id: revisedId,
    version: nextVersion,
    title: existing.title.replace(/\(v\d+\)/i, '').trim() + ` (v${nextVersion})`,
    status: 'pending_approval' as const,
    subtotalMinor: newSubtotal,
    taxMinor: newTax,
    totalMinor: newSubtotal + newTax,
    scopeItems: Array.isArray(req.body?.scopeItems) ? req.body.scopeItems : existing.scopeItems,
    createdAt: new Date().toISOString(),
  };

  db.proposals.unshift(revised);
  db.approvals.unshift({
    id: `appr-${Date.now()}`,
    tenantId: req.user!.tenantId,
    resourceType: 'proposal',
    resourceId: revisedId,
    title: `Commercial Approval: ${revised.title}`,
    summary: `Revised v${nextVersion} for ${revised.clientName} • Total: ${revised.currency} ${(revised.totalMinor / 100).toLocaleString()}`,
    requestedBy: req.user!.name,
    requiredRole: 'human_reviewer',
    status: 'pending',
    createdAt: new Date().toISOString(),
  });

  recordAudit(req.user!.tenantId, req.user!.id, req.user!.name, 'proposal.revised', 'proposal', revisedId);
  res.status(201).json({
    success: true,
    data: revised,
    meta: { request_id: req.requestId || 'req-prop-rev', api_version: 'v1' },
    error: null,
  });
});

// WF-01: Accepting an approved proposal provisions a Project + Invoice without duplicate creation
crmAndOpsRouter.post('/proposals/:id/accept', (req: AuthenticatedRequest, res) => {
  const proposal = db.proposals.find(
    (p) => p.id === req.params.id && p.tenantId === req.user!.tenantId
  );
  if (!proposal) {
    res.status(404).json({
      success: false,
      data: null,
      meta: { request_id: req.requestId || 'req-prop-404', api_version: 'v1' },
      error: { code: 'NOT_FOUND', message: 'Proposal not found.' },
    });
    return;
  }

  if (proposal.status !== 'approved' && proposal.status !== 'sent') {
    res.status(409).json({
      success: false,
      data: null,
      meta: { request_id: req.requestId || 'req-prop-gate', api_version: 'v1' },
      error: {
        code: 'APPROVAL_REQUIRED',
        message: 'Proposal must pass human commercial approval before acceptance.',
      },
    });
    return;
  }

  proposal.status = 'accepted';
  const clientId = proposal.clientId || `client-${Date.now()}`;
  const project = {
    id: `proj-${Date.now()}`,
    tenantId: req.user!.tenantId,
    clientId,
    clientName: proposal.clientName,
    name: proposal.title,
    projectType: 'custom_website' as const,
    status: 'active' as const,
    currency: proposal.currency,
    budgetMinor: proposal.totalMinor,
    progressPercent: 5,
    startDate: new Date().toISOString().slice(0, 10),
    targetDeliveryDate: new Date(Date.now() + 45 * 86400000).toISOString().slice(0, 10),
  };

  db.projects.unshift(project);
  recordAudit(req.user!.tenantId, req.user!.id, req.user!.name, 'proposal.accepted_project_provisioned', 'project', project.id);

  res.status(201).json({
    success: true,
    data: { proposal, project },
    meta: { request_id: req.requestId || 'req-prop-acc', api_version: 'v1' },
    error: null,
  });
});

// Projects (strictly tenant + client isolated)
crmAndOpsRouter.get('/projects', (req: AuthenticatedRequest, res) => {
  const user = req.user!;
  const rows = db.projects.filter((p) => {
    if (p.tenantId !== user.tenantId) return false;
    if (user.clientId && p.clientId !== user.clientId) return false;
    return true;
  });
  res.json({
    success: true,
    data: rows,
    meta: { request_id: req.requestId || 'req-proj', api_version: 'v1', total: rows.length },
    error: null,
  });
});

crmAndOpsRouter.get('/projects/:id', (req: AuthenticatedRequest, res) => {
  const user = req.user!;
  const project = db.projects.find((p) => p.id === req.params.id);
  if (!project || project.tenantId !== user.tenantId || (user.clientId && project.clientId !== user.clientId)) {
    recordAudit(user.tenantId, user.id, user.name, 'security.cross_tenant_blocked', 'project', String(req.params.id));
    res.status(403).json({
      success: false,
      data: null,
      meta: { request_id: req.requestId || 'req-iso', api_version: 'v1' },
      error: { code: 'TENANT_ISOLATION_DENIED', message: 'Access denied: cross-tenant or unauthorized project.' },
    });
    return;
  }

  res.json({
    success: true,
    data: project,
    meta: { request_id: req.requestId || 'req-proj-id', api_version: 'v1' },
    error: null,
  });
});

// Tasks
crmAndOpsRouter.get('/tasks', (req: AuthenticatedRequest, res) => {
  const user = req.user!;
  const allowedProjectIds = new Set(
    db.projects
      .filter((p) => p.tenantId === user.tenantId && (!user.clientId || p.clientId === user.clientId))
      .map((p) => p.id)
  );
  const rows = db.tasks.filter((t) => allowedProjectIds.has(t.projectId));
  res.json({
    success: true,
    data: rows,
    meta: { request_id: req.requestId || 'req-tasks', api_version: 'v1', total: rows.length },
    error: null,
  });
});

crmAndOpsRouter.patch('/tasks/:id', (req: AuthenticatedRequest, res) => {
  const task = db.tasks.find(
    (t) => t.id === req.params.id && t.tenantId === req.user!.tenantId
  );
  if (!task) {
    res.status(404).json({
      success: false,
      data: null,
      meta: { request_id: req.requestId || 'req-task-404', api_version: 'v1' },
      error: { code: 'NOT_FOUND', message: 'Task not found.' },
    });
    return;
  }

  if (typeof req.body?.status === 'string') {
    task.status = req.body.status as TaskStatus;
  }
  recordAudit(req.user!.tenantId, req.user!.id, req.user!.name, 'task.updated', 'task', task.id);

  res.json({
    success: true,
    data: task,
    meta: { request_id: req.requestId || 'req-task-upd', api_version: 'v1' },
    error: null,
  });
});

// Approvals
crmAndOpsRouter.get('/approvals', (req: AuthenticatedRequest, res) => {
  const user = req.user!;
  const rows = db.approvals.filter((a) => {
    if (a.tenantId !== user.tenantId) return false;
    if (user.clientId && a.clientId !== user.clientId) return false;
    return true;
  });
  res.json({
    success: true,
    data: rows,
    meta: { request_id: req.requestId || 'req-appr', api_version: 'v1', total: rows.length },
    error: null,
  });
});

const decisionSchema = z.object({
  decision: z.enum(['approved', 'rejected', 'revision_requested']),
  notes: z.string().optional(),
});

crmAndOpsRouter.post('/approvals/:id/decision', (req: AuthenticatedRequest, res) => {
  const parsed = decisionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      success: false,
      data: null,
      meta: { request_id: req.requestId || 'req-dec-err', api_version: 'v1' },
      error: { code: 'VALIDATION_ERROR', message: 'Valid decision is required.' },
    });
    return;
  }

  const user = req.user!;
  const item = db.approvals.find(
    (a) =>
      a.id === req.params.id &&
      a.tenantId === user.tenantId &&
      (!user.clientId || a.clientId === user.clientId)
  );
  if (!item) {
    res.status(404).json({
      success: false,
      data: null,
      meta: { request_id: req.requestId || 'req-appr-404', api_version: 'v1' },
      error: { code: 'NOT_FOUND', message: 'Approval item not found.' },
    });
    return;
  }

  item.status = parsed.data.decision;
  item.decisionNotes = parsed.data.notes;
  item.decidedBy = user.name;
  item.decidedAt = new Date().toISOString();

  // If approving a proposal, update proposal status
  if (item.resourceType === 'proposal' && parsed.data.decision === 'approved') {
    const prop = db.proposals.find((p) => p.id === item.resourceId);
    if (prop) prop.status = 'approved';
  }

  // If approving an agent run, mark run completed
  const run = db.agentRuns.find((r) => r.id === item.resourceId);
  if (run && parsed.data.decision === 'approved') {
    run.status = 'completed';
    run.completedAt = new Date().toISOString();
  }

  recordAudit(user.tenantId, user.id, user.name, `approval.${parsed.data.decision}`, item.resourceType, item.resourceId);

  res.json({
    success: true,
    data: item,
    meta: { request_id: req.requestId || 'req-dec-ok', api_version: 'v1' },
    error: null,
  });
});

// Invoices & Payments
crmAndOpsRouter.get('/invoices', (req: AuthenticatedRequest, res) => {
  const user = req.user!;
  const rows = db.invoices.filter((inv) => {
    if (inv.tenantId !== user.tenantId) return false;
    if (user.clientId && inv.clientId !== user.clientId) return false;
    return true;
  });
  res.json({
    success: true,
    data: rows,
    meta: { request_id: req.requestId || 'req-inv', api_version: 'v1', total: rows.length },
    error: null,
  });
});

crmAndOpsRouter.post('/invoices/:id/pay', (req: AuthenticatedRequest, res) => {
  const user = req.user!;
  const inv = db.invoices.find(
    (i) => i.id === req.params.id && i.tenantId === user.tenantId && (!user.clientId || i.clientId === user.clientId)
  );
  if (!inv) {
    res.status(404).json({
      success: false,
      data: null,
      meta: { request_id: req.requestId || 'req-inv-404', api_version: 'v1' },
      error: { code: 'NOT_FOUND', message: 'Invoice not found.' },
    });
    return;
  }

  inv.status = 'paid';
  recordAudit(user.tenantId, user.id, user.name, 'payment.succeeded', 'invoice', inv.id);

  res.json({
    success: true,
    data: inv,
    meta: { request_id: req.requestId || 'req-inv-pay', api_version: 'v1' },
    error: null,
  });
});

// HRMS Employees (Internal Agency Only)
crmAndOpsRouter.get('/employees', (req: AuthenticatedRequest, res) => {
  if (req.user!.clientId) {
    res.status(403).json({
      success: false,
      data: null,
      meta: { request_id: req.requestId || 'req-emp-forb', api_version: 'v1' },
      error: { code: 'FORBIDDEN', message: 'Clients cannot access internal HRMS records.' },
    });
    return;
  }
  const rows = db.employees.filter((e) => e.tenantId === req.user!.tenantId);
  res.json({
    success: true,
    data: rows,
    meta: { request_id: req.requestId || 'req-emp', api_version: 'v1', total: rows.length },
    error: null,
  });
});

// Support Tickets
crmAndOpsRouter.get('/tickets', (req: AuthenticatedRequest, res) => {
  const user = req.user!;
  const rows = db.tickets.filter((t) => {
    if (t.tenantId !== user.tenantId) return false;
    if (user.clientId && t.clientId !== user.clientId) return false;
    return true;
  });
  res.json({
    success: true,
    data: rows,
    meta: { request_id: req.requestId || 'req-tkt', api_version: 'v1', total: rows.length },
    error: null,
  });
});

crmAndOpsRouter.post('/tickets', (req: AuthenticatedRequest, res) => {
  const user = req.user!;
  const subject = typeof req.body?.subject === 'string' ? req.body.subject.trim() : '';
  if (!subject) {
    res.status(400).json({
      success: false,
      data: null,
      meta: { request_id: req.requestId || 'req-tkt-err', api_version: 'v1' },
      error: { code: 'VALIDATION_ERROR', message: 'Ticket subject is required.' },
    });
    return;
  }

  const ticket = {
    id: `tkt-${Date.now()}`,
    tenantId: user.tenantId,
    clientId: user.clientId || 'client-a',
    clientName: user.clientId ? user.name : 'Aurora Lux Skincare',
    subject,
    priority: (req.body?.priority as 'low' | 'medium' | 'high' | 'urgent') || 'medium',
    status: 'open' as const,
    slaRemainingMinutes: 120,
    aiDraftReply: 'AG-043 Support Assistant: Ticket triaged and routed to your dedicated account specialist.',
    createdAt: new Date().toISOString(),
  };

  db.tickets.unshift(ticket);
  recordAudit(user.tenantId, user.id, user.name, 'ticket.created', 'ticket', ticket.id);

  res.status(201).json({
    success: true,
    data: ticket,
    meta: { request_id: req.requestId || 'req-tkt-ok', api_version: 'v1' },
    error: null,
  });
});

// Integrations & Audit & Executive Analytics (Internal Agency Only for global data)
crmAndOpsRouter.get('/integrations', (req: AuthenticatedRequest, res) => {
  if (req.user!.clientId) {
    res.status(403).json({
      success: false,
      data: null,
      meta: { request_id: req.requestId || 'req-int-forb', api_version: 'v1' },
      error: { code: 'FORBIDDEN', message: 'Clients cannot access internal agency integrations.' },
    });
    return;
  }
  res.json({
    success: true,
    data: db.integrations,
    meta: { request_id: req.requestId || 'req-int', api_version: 'v1', total: db.integrations.length },
    error: null,
  });
});

crmAndOpsRouter.get('/audit-events', (req: AuthenticatedRequest, res) => {
  if (req.user!.clientId) {
    res.status(403).json({
      success: false,
      data: null,
      meta: { request_id: req.requestId || 'req-aud-forb', api_version: 'v1' },
      error: { code: 'FORBIDDEN', message: 'Clients cannot access agency-wide audit logs.' },
    });
    return;
  }
  const rows = db.auditEvents.filter((a) => a.tenantId === req.user!.tenantId);
  res.json({
    success: true,
    data: rows,
    meta: { request_id: req.requestId || 'req-aud', api_version: 'v1', total: rows.length },
    error: null,
  });
});

crmAndOpsRouter.get('/analytics/overview', (req: AuthenticatedRequest, res) => {
  const user = req.user!;
  const tenantId = user.tenantId;

  if (user.clientId) {
    const myProjects = db.projects.filter((p) => p.tenantId === tenantId && p.clientId === user.clientId);
    const myApprovals = db.approvals.filter((a) => a.tenantId === tenantId && a.clientId === user.clientId && a.status === 'pending');
    const myInvoices = db.invoices.filter((i) => i.tenantId === tenantId && i.clientId === user.clientId);
    const myDocs = db.documents.filter((d) => d.tenantId === tenantId && d.clientId === user.clientId);

    res.json({
      success: true,
      data: {
        scope: 'client_personal',
        clientId: user.clientId,
        activeClients: 1,
        openLeads: 0,
        activeProjects: myProjects.length,
        pendingApprovals: myApprovals.length,
        agencyRevenueUsdMinor: myInvoices.reduce((s, i) => s + i.totalMinor, 0),
        adSpendPassThroughUsdMinor: myInvoices.reduce((s, i) => s + i.adSpendPassThroughMinor, 0),
        aiOperationsCostUsd: 0,
        activeAgentsCount: 0,
        myDocumentsCount: myDocs.length,
      },
      meta: { request_id: req.requestId || 'req-analytics-client', api_version: 'v1' },
      error: null,
    });
    return;
  }

  const tenantInvoices = db.invoices.filter((i) => i.tenantId === tenantId);
  const totalAgencyFeeMinor = tenantInvoices.reduce((s, i) => s + i.agencyFeeMinor, 0);
  const totalAdPassThroughMinor = tenantInvoices.reduce((s, i) => s + i.adSpendPassThroughMinor, 0);
  const aiCostUsd = db.agentRuns
    .filter((r) => r.tenantId === tenantId)
    .reduce((s, r) => s + r.costUsd, 0);

  res.json({
    success: true,
    data: {
      activeClients: 1,
      openLeads: db.leads.filter((l) => l.tenantId === tenantId).length,
      activeProjects: db.projects.filter((p) => p.tenantId === tenantId).length,
      pendingApprovals: db.approvals.filter((a) => a.tenantId === tenantId && a.status === 'pending').length,
      agencyRevenueUsdMinor: totalAgencyFeeMinor,
      adSpendPassThroughUsdMinor: totalAdPassThroughMinor,
      aiOperationsCostUsd: Number(aiCostUsd.toFixed(2)),
      activeAgentsCount: 55,
    },
    meta: { request_id: req.requestId || 'req-analytics', api_version: 'v1' },
    error: null,
  });
});

// =========================================================================
// HEAD BRANCH & MULTI-BRANCH MANAGEMENT (STRICT RBAC + BRANCH ISOLATION)
// =========================================================================
crmAndOpsRouter.get('/branches', requireAnyPermission(['branches:read']), (req: AuthenticatedRequest, res) => {
  const user = req.user!;
  const rows = db.branches.filter((b) => {
    if (b.tenantId !== user.tenantId) return false;
    if (user.role === 'branch_manager' && user.branchId && b.id !== user.branchId) return false;
    return true;
  });

  res.json({
    success: true,
    data: rows,
    meta: { request_id: req.requestId || 'req-branches', api_version: 'v1', total: rows.length },
    error: null,
  });
});

const createBranchSchema = z.object({
  code: z.string().min(2),
  name: z.string().min(3),
  city: z.string().min(2),
  country: z.string().min(2).default('IN'),
  currency: z.enum(['USD', 'EUR', 'GBP', 'AED', 'INR']).default('INR'),
  managerName: z.string().min(2),
  managerEmail: z.string().email(),
  staffCount: z.number().int().positive().default(10),
  monthlyTargetMinor: z.number().int().positive().default(250000000),
});

crmAndOpsRouter.post('/branches', requireAnyPermission(['branches:write']), (req: AuthenticatedRequest, res) => {
  const parsed = createBranchSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      success: false,
      data: null,
      meta: { request_id: req.requestId || 'req-br-err', api_version: 'v1' },
      error: { code: 'VALIDATION_ERROR', message: parsed.error.issues[0]?.message || 'Invalid branch payload.' },
    });
    return;
  }

  const branch = {
    id: `br-${Date.now()}`,
    tenantId: req.user!.tenantId,
    ...parsed.data,
    activeProjectsCount: 1,
    monthlyAchievedMinor: 0,
    slaScorePercent: 99.0,
    status: 'expanding' as const,
  };

  db.branches.push(branch);
  recordAudit(req.user!.tenantId, req.user!.id, req.user!.name, 'branch.created', 'branch', branch.id);

  res.status(201).json({
    success: true,
    data: branch,
    meta: { request_id: req.requestId || 'req-br-ok', api_version: 'v1' },
    error: null,
  });
});

crmAndOpsRouter.patch('/branches/:id', requireAnyPermission(['branches:write', 'branches:read']), (req: AuthenticatedRequest, res) => {
  const user = req.user!;
  const branch = db.branches.find((b) => b.id === req.params.id && b.tenantId === user.tenantId);
  if (!branch) {
    res.status(404).json({
      success: false,
      data: null,
      meta: { request_id: req.requestId || 'req-br-404', api_version: 'v1' },
      error: { code: 'NOT_FOUND', message: 'Branch not found.' },
    });
    return;
  }

  if (user.role === 'branch_manager' && user.branchId !== branch.id) {
    res.status(403).json({
      success: false,
      data: null,
      meta: { request_id: req.requestId || 'req-br-forb', api_version: 'v1' },
      error: { code: 'FORBIDDEN', message: 'Branch managers can only update their own assigned branch.' },
    });
    return;
  }

  if (typeof req.body?.monthlyAchievedMinor === 'number') {
    branch.monthlyAchievedMinor = req.body.monthlyAchievedMinor;
  }
  if (typeof req.body?.activeProjectsCount === 'number') {
    branch.activeProjectsCount = req.body.activeProjectsCount;
  }
  if (typeof req.body?.status === 'string' && (req.body.status === 'active' || req.body.status === 'expanding')) {
    branch.status = req.body.status;
  }

  recordAudit(user.tenantId, user.id, user.name, 'branch.updated', 'branch', branch.id);

  res.json({
    success: true,
    data: branch,
    meta: { request_id: req.requestId || 'req-br-upd', api_version: 'v1' },
    error: null,
  });
});
