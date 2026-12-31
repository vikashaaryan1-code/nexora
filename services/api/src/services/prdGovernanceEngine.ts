import { recordAudit } from '../data/seedStore.js';

export interface LegalSourceEntry {
  id: string;
  title: string;
  url: string;
  jurisdiction: string;
  effectiveDate: string;
}

export interface ComplianceObligation {
  id: string;
  framework: string;
  jurisdiction: string;
  requirement: string;
  dueDate: string;
  owner: string;
  status: 'compliant' | 'due_soon' | 'pending_counsel_review';
  acknowledgedCount: number;
}

export interface PayrollBatch {
  id: string;
  period: string;
  branchCode: string;
  employeeCount: number;
  grossInrMinor: number;
  deductionsInrMinor: number;
  netPayableInrMinor: number;
  status: 'open' | 'calculated' | 'maker_submitted' | 'approved' | 'paid_locked';
  makerId?: string;
  makerName?: string;
  approverId?: string;
  approverName?: string;
  updatedAt: string;
}

export interface CommissionRecord {
  id: string;
  earnerName: string;
  planName: string;
  collectedFeeInrMinor: number;
  refundOrPassThroughMinor: number;
  eligibleBaseMinor: number;
  ratePercent: number;
  commissionMinor: number;
  status: 'calculated' | 'manager_reviewed' | 'finance_verified' | 'approved' | 'paid';
  createdAt: string;
}

const LEGAL_SOURCES: LegalSourceEntry[] = [
  { id: 'S1', title: 'Ministry of Labour & Employment — Four Labour Codes, Central Rules & FAQs', url: 'https://www.labour.gov.in/offerings/schemes-and-services/details/labour-codes-gzNzQzMtQWa', jurisdiction: 'India Central', effectiveDate: '2025-11-21' },
  { id: 'S2', title: 'PIB — Labour Codes effective 21 Nov 2025; Central Rules notified 8 May 2026', url: 'https://www.pib.gov.in/PressNoteDetails.aspx?ModuleId=3&NoteId=161203&lang=2&reg=48', jurisdiction: 'India Central', effectiveDate: '2026-05-08' },
  { id: 'S3', title: 'Lok Sabha Answer (21 Dec 2026) — Labour Codes Implementation Status', url: 'https://sansad.in/getFile/lsapps/loksabhaquestions/annex/189/AU193_bz7yNJ.pdf?source=lsapps', jurisdiction: 'India Central', effectiveDate: '2026-12-21' },
  { id: 'S4', title: 'Ministry of Women & Child Development — POSH Act, 2013 & Rules', url: 'https://wcd.gov.in/women/legislations', jurisdiction: 'India Central', effectiveDate: '2013-12-09' },
  { id: 'S5', title: 'MeitY — Digital Personal Data Protection (DPDP) Rules, 2025 Gazette', url: 'https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf', jurisdiction: 'India Central', effectiveDate: '2025-11-01' },
  { id: 'S6', title: 'CBIC — GST Tax Invoice & SAC Rules', url: 'https://cbic-gst.gov.in/gst-invoice-rules.html', jurisdiction: 'India Central / States', effectiveDate: '2017-07-01' },
  { id: 'S7', title: 'ESIC — Employer & Employee Coverage Guide', url: 'https://esic.gov.in/attachments/publicationfile/6f07d59519cd08df9f2dfd9f5da8ac03.pdf', jurisdiction: 'India Central', effectiveDate: '2025-01-01' },
  { id: 'S8', title: 'EPFO — Unified Employer Portal & ECR Compliance', url: 'https://unifiedportal-emp.epfindia.gov.in/epfo/', jurisdiction: 'India Central', effectiveDate: '2025-01-01' },
  { id: 'S9', title: 'Ministry of Labour & Employment — State/UT Labour Jurisdiction', url: 'https://www.labour.gov.in/ministry', jurisdiction: 'India States/UTs', effectiveDate: '2026-01-01' },
  { id: 'S10', title: 'EPFO Annual Report & Social Security Reference', url: 'https://pmvbry-cdn.epfindia.gov.in/wp-content/uploads/2025/08/Annual_Report_2023-24.pdf', jurisdiction: 'India Central', effectiveDate: '2025-08-01' },
];

const OBLIGATIONS: ComplianceObligation[] = [
  { id: 'obl-1', framework: 'Code on Wages, 2019 & Central Rules 2026', jurisdiction: 'UP (Noida HQ) & Bihar', requirement: 'Minimum wage / floor wage alignment, timely monthly payout & wage register', dueDate: '2027-01-07', owner: 'HR & Payroll Head', status: 'compliant', acknowledgedCount: 42 },
  { id: 'obl-2', framework: 'Code on Social Security, 2020 (EPFO / ESIC)', jurisdiction: 'India All Branches', requirement: 'Monthly EPF ECR remittance by 15th & wage definition verification', dueDate: '2027-01-15', owner: 'Finance & Payroll Maker', status: 'compliant', acknowledgedCount: 42 },
  { id: 'obl-3', framework: 'POSH Act, 2013 & Internal Committee', jurisdiction: 'India Establishments (10+ Staff)', requirement: 'Visible POSH policy, IC constitution & annual awareness training', dueDate: '2027-01-31', owner: 'VP People & Compliance', status: 'compliant', acknowledgedCount: 39 },
  { id: 'obl-4', framework: 'DPDP Act & Rules, 2025 + GDPR Art. 28', jurisdiction: 'India & EU/UK', requirement: 'Privacy notices, 1-ID-1-session isolation, consent logs & 72h breach readiness', dueDate: '2027-01-10', owner: 'CISO & Legal Counsel', status: 'compliant', acknowledgedCount: 42 },
  { id: 'obl-5', framework: 'CBIC GST & TDS (Sec 192 / 194J) + MSME 43B(h)', jurisdiction: 'India Tax', requirement: 'SAC 998314/998361 invoices, quarterly 24Q/26Q & 45-day MSME payments', dueDate: '2027-01-20', owner: 'Head of Finance', status: 'due_soon', acknowledgedCount: 18 },
];

const PAYROLL_BATCHES: PayrollBatch[] = [
  {
    id: 'pay-2026-12',
    period: 'December 2026',
    branchCode: 'HQ-NOIDA / ALL-IN',
    employeeCount: 42,
    grossInrMinor: 385000000,
    deductionsInrMinor: 61600000,
    netPayableInrMinor: 323400000,
    status: 'maker_submitted',
    makerId: 'usr-emp-1',
    makerName: 'Rohan Kapoor (Payroll Maker)',
    updatedAt: '2026-12-30T10:00:00Z',
  },
];

const COMMISSIONS: CommissionRecord[] = [
  {
    id: 'comm-101',
    earnerName: 'Kabir Malhotra (Sales / Branch Mgr)',
    planName: 'Sales Executive — New Client (5% Net Collected)',
    collectedFeeInrMinor: 10000000,
    refundOrPassThroughMinor: 0,
    eligibleBaseMinor: 10000000,
    ratePercent: 5,
    commissionMinor: 500000,
    status: 'finance_verified',
    createdAt: '2026-12-29T09:00:00Z',
  },
];

export function getComplianceRegister() {
  return {
    baselineDate: '2026-12-31',
    legalSources: LEGAL_SOURCES,
    obligations: OBLIGATIONS,
    stateProfiles: [
      { state: 'Uttar Pradesh (Noida HQ)', gstCode: '09', status: 'Active • Counsel Verified' },
      { state: 'Bihar (Patna Hub)', gstCode: '10', status: 'Active • State Rules Loaded' },
      { state: 'Delhi NCR', gstCode: '07', status: 'Active • State Rules Loaded' },
      { state: 'Karnataka (Bengaluru Tech)', gstCode: '29', status: 'Active • State Rules Loaded' },
    ],
  };
}

export function acknowledgeComplianceObligation(id: string, actorId: string, actorName: string) {
  const obl = OBLIGATIONS.find((o) => o.id === id);
  if (!obl) return null;
  obl.acknowledgedCount += 1;
  obl.status = 'compliant';
  recordAudit('tenant-agency-1', actorId, actorName, 'compliance.acknowledged', 'obligation', id);
  return obl;
}

export function getPayrollAndCommissions() {
  return {
    batches: PAYROLL_BATCHES,
    commissions: COMMISSIONS,
  };
}

export function advancePayrollBatch(
  batchId: string,
  action: 'approve' | 'pay_lock',
  actorId: string,
  actorName: string
): { ok: true; batch: PayrollBatch } | { ok: false; code: string; message: string } {
  const batch = PAYROLL_BATCHES.find((b) => b.id === batchId);
  if (!batch) return { ok: false, code: 'NOT_FOUND', message: 'Payroll batch not found.' };

  if (action === 'approve') {
    if (batch.makerId === actorId) {
      return {
        ok: false,
        code: 'MAKER_CHECKER_VIOLATION',
        message: 'PRD Gate 19: Payroll Maker cannot approve or release their own payroll batch.',
      };
    }
    batch.status = 'approved';
    batch.approverId = actorId;
    batch.approverName = actorName;
  } else {
    if (batch.status !== 'approved') {
      return { ok: false, code: 'APPROVAL_REQUIRED', message: 'Batch must be approved before payment & lock.' };
    }
    batch.status = 'paid_locked';
  }

  batch.updatedAt = new Date().toISOString();
  recordAudit('tenant-agency-1', actorId, actorName, `payroll.${action}`, 'payroll_batch', batchId);
  return { ok: true, batch };
}

export function calculateAndLogCommission(
  earnerName: string,
  planName: string,
  collectedFeeInrMinor: number,
  refundOrPassThroughMinor: number,
  ratePercent: number,
  actorId: string,
  actorName: string
): CommissionRecord {
  const eligibleBaseMinor = Math.max(collectedFeeInrMinor - refundOrPassThroughMinor, 0);
  const commissionMinor = Math.round((eligibleBaseMinor * ratePercent) / 100);
  const rec: CommissionRecord = {
    id: `comm-${Date.now()}`,
    earnerName,
    planName,
    collectedFeeInrMinor,
    refundOrPassThroughMinor,
    eligibleBaseMinor,
    ratePercent,
    commissionMinor,
    status: 'calculated',
    createdAt: new Date().toISOString(),
  };
  COMMISSIONS.unshift(rec);
  recordAudit('tenant-agency-1', actorId, actorName, 'commission.calculated', 'commission', rec.id);
  return rec;
}
