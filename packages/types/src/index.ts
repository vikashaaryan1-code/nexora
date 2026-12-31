export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'AED' | 'INR';

export type UserRole =
  | 'super_admin'
  | 'agency_admin'
  | 'branch_head'
  | 'branch_manager'
  | 'sales_executive'
  | 'project_manager'
  | 'marketing_strategist'
  | 'developer'
  | 'ai_operator'
  | 'finance_manager'
  | 'client_admin'
  | 'client_viewer'
  | 'employee';

export interface AuthUser {
  id: string;
  tenantId: string;
  email: string;
  name: string;
  role: UserRole;
  permissions: string[];
  mfaEnabled: boolean;
  clientId?: string;
  branchId?: string;
  branchName?: string;
}

export interface BranchOffice {
  id: string;
  tenantId: string;
  code: string;
  name: string;
  city: string;
  country: string;
  currency: CurrencyCode;
  managerName: string;
  managerEmail: string;
  staffCount: number;
  activeProjectsCount: number;
  monthlyTargetMinor: number;
  monthlyAchievedMinor: number;
  slaScorePercent: number;
  status: 'active' | 'expanding';
}

export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  meta: {
    request_id: string;
    api_version: string;
    total?: number;
  };
  error: {
    code: string;
    message: string;
  } | null;
}

export type ServiceCategoryId =
  | 'marketing'
  | 'social'
  | 'ads'
  | 'creative'
  | 'website'
  | 'ecommerce'
  | 'software'
  | 'apps'
  | 'ai'
  | 'cloud'
  | 'security'
  | 'consulting';

export interface ServiceCatalogItem {
  id: string;
  category: ServiceCategoryId;
  categoryLabel: string;
  name: string;
  slug: string;
  subServices: string[];
  description: string;
  deliveryScope: string[];
  pricingType: 'fixed' | 'monthly_retainer' | 'milestone' | 'usage_plus_setup';
  basePriceMinor: number;
  currency: CurrencyCode;
  estimatedDeliveryDays: [number, number];
  revisionAllowance: number;
  supportedRegions: string[];
}

export interface QuoteCalculationInput {
  serviceId: string;
  currency: CurrencyCode;
  complexity: 'standard' | 'growth' | 'enterprise';
  region: 'US' | 'EU' | 'UK' | 'UAE' | 'IN';
  addOns: string[];
  discountPercent?: number;
}

export interface QuoteCalculationResult {
  serviceId: string;
  serviceName: string;
  currency: CurrencyCode;
  exchangeRateToUsd: number;
  baseAmountMinor: number;
  addOnsMinor: number;
  complexityAdjustmentMinor: number;
  regionalAdjustmentMinor: number;
  discountMinor: number;
  taxRatePercent: number;
  taxMinor: number;
  totalMinor: number;
  formattedTotal: string;
  validUntil: string;
}

export type LeadStage =
  | 'new'
  | 'contacted'
  | 'qualified'
  | 'proposal_sent'
  | 'negotiation'
  | 'won'
  | 'lost';

export interface Lead {
  id: string;
  tenantId: string;
  source: 'website' | 'free_audit' | 'referral' | 'campaign' | 'manual';
  name: string;
  email: string;
  company: string;
  country: string;
  timezone: string;
  serviceInterest: string;
  budgetCurrency: CurrencyCode;
  estimatedBudgetMinor: number;
  stage: LeadStage;
  aiQualificationScore: number;
  aiSummary?: string;
  ownerId?: string;
  consentMarketing: boolean;
  createdAt: string;
}

export interface Proposal {
  id: string;
  tenantId: string;
  leadId?: string;
  clientId?: string;
  clientName: string;
  title: string;
  version: number;
  status: 'draft' | 'pending_approval' | 'approved' | 'sent' | 'accepted' | 'rejected';
  currency: CurrencyCode;
  subtotalMinor: number;
  taxMinor: number;
  totalMinor: number;
  scopeItems: string[];
  validUntil: string;
  createdAt: string;
}

export type TaskStatus =
  | 'Backlog'
  | 'Assigned'
  | 'In Progress'
  | 'Review'
  | 'Client Approval'
  | 'Done'
  | 'Blocked'
  | 'Rejected'
  | 'Cancelled';

export interface Project {
  id: string;
  tenantId: string;
  clientId: string;
  clientName: string;
  name: string;
  projectType:
    | 'custom_website'
    | 'wordpress'
    | 'shopify'
    | 'nextjs_app'
    | 'mobile_app'
    | 'seo_growth'
    | 'ads_campaign'
    | 'ai_automation';
  status: 'planning' | 'active' | 'review' | 'completed' | 'on_hold';
  currency: CurrencyCode;
  budgetMinor: number;
  progressPercent: number;
  startDate: string;
  targetDeliveryDate: string;
}

export interface Task {
  id: string;
  tenantId: string;
  projectId: string;
  title: string;
  department: string;
  status: TaskStatus;
  priority: 'low' | 'medium' | 'high' | 'critical';
  assigneeType: 'human' | 'ai_agent';
  assigneeName: string;
  dueDate: string;
  estimatedHours: number;
}

export interface ApprovalItem {
  id: string;
  tenantId: string;
  clientId?: string;
  resourceType: 'proposal' | 'creative' | 'ad_campaign' | 'deployment' | 'refund' | 'deliverable';
  resourceId: string;
  title: string;
  summary: string;
  requestedBy: string;
  requiredRole: 'human_reviewer' | 'client_admin' | 'finance_manager';
  status: 'pending' | 'approved' | 'rejected' | 'revision_requested';
  decisionNotes?: string;
  decidedBy?: string;
  decidedAt?: string;
  createdAt: string;
}

export interface Invoice {
  id: string;
  tenantId: string;
  clientId: string;
  clientName: string;
  invoiceNumber: string;
  currency: CurrencyCode;
  subtotalMinor: number;
  taxMinor: number;
  totalMinor: number;
  adSpendPassThroughMinor: number;
  agencyFeeMinor: number;
  status: 'draft' | 'issued' | 'paid' | 'overdue' | 'refunded';
  dueDate: string;
  issuedAt: string;
}

export interface CompetitorAdInsight {
  id: string;
  competitorDomain: string;
  platform: 'Google Ads' | 'Meta Ads' | 'LinkedIn Ads';
  headline: string;
  hookAnalysis: string;
  offerDetected: string;
  ctaType: string;
  audienceFitScore: number;
  recommendedAngle: string;
  status: 'analyzed' | 'pending_human_review' | 'approved_for_build';
}

export interface AgentDefinition {
  id: string; // AG-001..AG-055
  name: string;
  department:
    | 'strategy'
    | 'sales'
    | 'seo'
    | 'social'
    | 'advertising'
    | 'creative'
    | 'development'
    | 'client_success'
    | 'analytics_finance'
    | 'operations_governance';
  responsibility: string;
  version: number;
  status: 'active' | 'paused';
  modelPolicy: {
    provider: string;
    model: string;
    fallbackAllowed: boolean;
  };
  allowedTools: string[];
  approvalPolicy: {
    research: 'automatic' | 'human_required';
    execution: 'human_required' | 'client_approval_required';
  };
  budgetLimitUsd: number;
  successRatePercent: number;
  avgCostUsd: number;
}

export interface AgentRun {
  id: string;
  tenantId: string;
  agentId: string;
  agentName: string;
  workflowId?: string;
  status: 'queued' | 'running' | 'awaiting_approval' | 'completed' | 'failed';
  inputSummary: string;
  outputSummary?: string;
  toolCalls: Array<{
    tool: string;
    status: 'success' | 'blocked';
    durationMs: number;
  }>;
  costUsd: number;
  startedAt: string;
  completedAt?: string;
}

export interface WorkflowDefinition {
  id: string; // WF-01..WF-10
  name: string;
  description: string;
  steps: string[];
  approvalGates: string[];
  activeRuns: number;
}

export interface Employee {
  id: string;
  tenantId: string;
  name: string;
  email: string;
  department: string;
  title: string;
  country: string;
  attendanceStatus: 'present' | 'remote' | 'on_leave';
  activeTasksCount: number;
}

export interface SupportTicket {
  id: string;
  tenantId: string;
  clientId: string;
  clientName: string;
  subject: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'in_progress' | 'waiting_client' | 'resolved';
  slaRemainingMinutes: number;
  aiDraftReply?: string;
  createdAt: string;
}

export interface IntegrationItem {
  id: string;
  provider: string;
  category: 'payments' | 'ads' | 'analytics' | 'code' | 'communication' | 'auth';
  status: 'connected' | 'disconnected' | 'reauth_required';
  scopes: string[];
  lastSyncAt?: string;
}

export interface AuditEvent {
  id: string;
  tenantId: string;
  actorId: string;
  actorName: string;
  action: string;
  resourceType: string;
  resourceId: string;
  createdAt: string;
}

export interface CountryProfile {
  code: string;
  name: string;
  currency: CurrencyCode;
  languages: string[];
  taxName: string;
  defaultTaxPercent: number;
  paymentProviders: string[];
  privacyFramework: string;
}

export type BillingCycle = 'monthly' | 'one_time' | 'hybrid';

export interface PricingPlan {
  id: string;
  code: string;
  name: string;
  tagline: string;
  category:
    | 'growth_marketing'
    | 'social_creative'
    | 'paid_ads'
    | 'web_ecommerce'
    | 'mobile_software'
    | 'ai_automation'
    | 'security_cloud'
    | 'enterprise_suite';
  billingCycle: BillingCycle;
  badge?: string;
  popular?: boolean;
  priceUsdMinor: number;
  annualDiscountPercent?: number;
  setupFeeUsdMinor?: number;
  deliveryTimeline: string;
  idealFor: string;
  includedServices: string[];
  deliverables: string[];
  automationIncluded: string[];
  supportSla: string;
}

export type DocumentType =
  | 'offer_letter'
  | 'salary_slip'
  | 'payment_receipt'
  | 'id_card'
  | 'appointment_letter'
  | 'experience_letter'
  | 'internship_certificate'
  | 'form16_tax_certificate'
  | 'project_completion_certificate'
  | 'client_welcome_letter'
  | 'msa_nda_contract'
  | 'sla_security_certificate'
  | 'ai_roi_audit_certificate'
  | 'agency_authorization_letter';

export interface GeneratedDocument {
  id: string;
  tenantId: string;
  clientId?: string;
  documentType: DocumentType;
  documentLabel: string;
  verificationCode: string;
  recipientName: string;
  recipientEmail: string;
  recipientRoleOrCompany: string;
  title: string;
  summary: string;
  issueDate: string;
  effectiveDate: string;
  validUntil?: string;
  signatoryName: string;
  signatoryTitle: string;
  currency?: CurrencyCode;
  amountMinor?: number;
  metadata: Record<string, string>;
  status: 'issued' | 'verified' | 'revoked';
  htmlContent: string;
  createdAt: string;
}

export interface AutopilotRunResult {
  runId: string;
  leadId: string;
  proposalId: string;
  invoiceId: string;
  projectId: string;
  tasksCreated: number;
  documentsGenerated: GeneratedDocument[];
  agentRunsTriggered: number;
  completedSteps: string[];
  createdAt: string;
}
