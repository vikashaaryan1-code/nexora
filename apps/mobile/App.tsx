import React, { useEffect, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { AuthUser, CurrencyCode, PricingPlan } from '@agency/types';
import { formatMobileMoney, mobileApiFetch, setMobileToken } from './src/lib/api';

type AppMode = 'client' | 'employee' | 'autopilot';
type ClientTab = 'Overview' | 'Pricing A-Z' | 'Approvals' | 'Billing' | 'Certs';
type EmployeeTab = 'Tasks' | 'AI Agents' | 'Certs' | 'Attendance' | 'Team';

interface EnrichedPlan extends PricingPlan {
  formattedPrice: string;
}

interface MobileApproval {
  id: string;
  title: string;
  summary: string;
  status: string;
}

interface MobileTask {
  id: string;
  title: string;
  department: string;
  status: string;
  priority: string;
}

interface MobileProject {
  id: string;
  name: string;
  projectType: string;
  progressPercent: number;
  targetDeliveryDate: string;
}

interface MobileInvoice {
  id: string;
  invoiceNumber: string;
  totalMinor: number;
  adSpendPassThroughMinor: number;
  agencyFeeMinor: number;
  currency: string;
  status: string;
}

interface MobileDocument {
  id: string;
  documentLabel: string;
  verificationCode: string;
  recipientName: string;
  recipientRoleOrCompany: string;
  issueDate: string;
  status: string;
}

interface MobileAgent {
  id: string;
  name: string;
  department: string;
  responsibility: string;
  status: string;
}

interface MobileEmployee {
  id: string;
  name: string;
  title: string;
  department: string;
  country: string;
  attendanceStatus: string;
}

interface MobilePaymentOrder {
  orderId: string;
  gatewayId: string;
  amountMinor: number;
  currency: CurrencyCode;
  qrPayload?: string;
  status: string;
}

const CURRENCIES: CurrencyCode[] = ['USD', 'INR', 'AED', 'GBP', 'EUR'];

export default function App() {
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [loginEmail, setLoginEmail] = useState('client-a@auroralux.com');
  const [loginPassword, setLoginPassword] = useState('AgencyOS#2026');
  const [loginError, setLoginError] = useState<string | null>(null);

  const [mode, setMode] = useState<AppMode>('client');
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [clientTab, setClientTab] = useState<ClientTab>('Overview');
  const [employeeTab, setEmployeeTab] = useState<EmployeeTab>('Tasks');
  const [billingFilter, setBillingFilter] = useState<'all' | 'monthly' | 'one_time'>('all');
  const [attendance, setAttendance] = useState<'Checked In (Remote)' | 'Checked Out'>('Checked In (Remote)');

  const [plans, setPlans] = useState<EnrichedPlan[]>([]);
  const [approvals, setApprovals] = useState<MobileApproval[]>([]);
  const [tasks, setTasks] = useState<MobileTask[]>([]);
  const [projects, setProjects] = useState<MobileProject[]>([]);
  const [invoices, setInvoices] = useState<MobileInvoice[]>([]);
  const [documents, setDocuments] = useState<MobileDocument[]>([]);
  const [agents, setAgents] = useState<MobileAgent[]>([]);
  const [employees, setEmployees] = useState<MobileEmployee[]>([]);

  // Autopilot & Quick Certificate & QR Checkout state
  const [autoClientName, setAutoClientName] = useState('Ananya Sharma');
  const [autoClientEmail, setAutoClientEmail] = useState('ananya@novatech.global');
  const [autoCompany, setAutoCompany] = useState('NovaTech Global');
  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [activeOrder, setActiveOrder] = useState<MobilePaymentOrder | null>(null);

  const loadData = () => {
    if (!authUser) return;

    mobileApiFetch<EnrichedPlan[]>(`/pricing-plans?currency=${currency}&billingCycle=${billingFilter}`, {}, false)
      .then((res) => {
        if (res.success && Array.isArray(res.data)) setPlans(res.data);
      })
      .catch(() => {});

    mobileApiFetch<MobileApproval[]>('/approvals')
      .then((res) => {
        if (res.success && Array.isArray(res.data)) setApprovals(res.data);
      })
      .catch(() => {});

    mobileApiFetch<MobileTask[]>('/tasks')
      .then((res) => {
        if (res.success && Array.isArray(res.data)) setTasks(res.data);
      })
      .catch(() => {});

    mobileApiFetch<MobileProject[]>('/projects')
      .then((res) => {
        if (res.success && Array.isArray(res.data)) setProjects(res.data);
      })
      .catch(() => {});

    mobileApiFetch<MobileInvoice[]>('/invoices')
      .then((res) => {
        if (res.success && Array.isArray(res.data)) setInvoices(res.data);
      })
      .catch(() => {});

    mobileApiFetch<MobileDocument[]>('/documents')
      .then((res) => {
        if (res.success && Array.isArray(res.data)) setDocuments(res.data);
      })
      .catch(() => {});

    mobileApiFetch<MobileAgent[]>('/agents')
      .then((res) => {
        if (res.success && Array.isArray(res.data)) setAgents(res.data.slice(0, 12));
      })
      .catch(() => {});

    mobileApiFetch<MobileEmployee[]>('/employees')
      .then((res) => {
        if (res.success && Array.isArray(res.data)) setEmployees(res.data);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadData();
  }, [authUser, mode, currency, billingFilter]);

  const handleMobileLogin = async () => {
    setLoginError(null);
    try {
      const res = await mobileApiFetch<{ token: string; user: AuthUser }>(
        '/auth/login',
        {
          method: 'POST',
          body: JSON.stringify({ email: loginEmail, password: loginPassword }),
        },
        false
      );
      if (res.success && res.data) {
        setMobileToken(res.data.token);
        setAuthUser(res.data.user);
        const isClient =
          res.data.user.role === 'client_admin' || res.data.user.role === 'client_viewer';
        setMode(isClient ? 'client' : 'employee');
      } else {
        setLoginError(res.error?.message || 'Invalid credentials');
      }
    } catch {
      setLoginError('API unreachable. Start @agency/api on port 4000.');
    }
  };

  const handleMobileLogout = () => {
    setMobileToken('');
    setAuthUser(null);
    setProjects([]);
    setInvoices([]);
    setApprovals([]);
    setDocuments([]);
  };

  if (!authUser) {
    return (
      <SafeAreaView style={styles.safe}>
        <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.card}>
            <Text style={styles.badge}>SECURE 1-ID-1-SESSION LOGIN</Text>
            <Text style={styles.brandTitle}>Global Agency OS Mobile</Text>
            <Text style={styles.cardSub}>
              Sign in with your Personal ID & Password. Only your own isolated dashboard is accessible.
            </Text>
            <TextInput
              style={styles.input}
              value={loginEmail}
              onChangeText={setLoginEmail}
              placeholder="Email / Login ID"
              autoCapitalize="none"
            />
            <TextInput
              style={styles.input}
              value={loginPassword}
              onChangeText={setLoginPassword}
              placeholder="Password"
              secureTextEntry
            />
            {loginError && <Text style={{ color: '#DC2626', fontSize: 12 }}>{loginError}</Text>}
            <TouchableOpacity style={styles.primaryBtn} onPress={handleMobileLogin}>
              <Text style={styles.primaryBtnText}>Sign In to My Dashboard</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const decideApproval = async (id: string, decision: 'approved' | 'revision_requested') => {
    setApprovals((prev) => prev.map((a) => (a.id === id ? { ...a, status: decision } : a)));
    try {
      await mobileApiFetch(`/approvals/${id}/decision`, {
        method: 'POST',
        body: JSON.stringify({ decision }),
      });
      setStatusBanner(`Approval ${id} marked ${decision}.`);
    } catch {
      // Offline optimistic state preserved
    }
  };

  const advanceTask = async (id: string, nextStatus: string) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status: nextStatus } : t)));
    try {
      await mobileApiFetch(`/tasks/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      setStatusBanner(`Task updated to ${nextStatus}.`);
    } catch {
      // Offline optimistic state preserved
    }
  };

  const runAutopilot = async (planId: string) => {
    try {
      const res = await mobileApiFetch<{ runId: string; documentsGenerated: MobileDocument[] }>(
        '/automations/autopilot',
        {
          method: 'POST',
          body: JSON.stringify({
            clientName: autoClientName,
            clientEmail: autoClientEmail,
            company: autoCompany,
            planId,
            currency,
            autoMarkCompleted: true,
          }),
        }
      );
      if (res.success && res.data) {
        setStatusBanner(
          `Autopilot ${res.data.runId} complete! Issued ${res.data.documentsGenerated.length} certificates & letters.`
        );
        loadData();
      }
    } catch {
      setStatusBanner('API unreachable. Start @agency/api on port 4000.');
    }
  };

  const generateQuickCertificate = async (documentType: string) => {
    try {
      const res = await mobileApiFetch<MobileDocument>('/documents/generate', {
        method: 'POST',
        body: JSON.stringify({
          documentType,
          recipientName: autoClientName,
          recipientEmail: autoClientEmail,
          recipientRoleOrCompany: autoCompany,
          currency,
          amountMinor: 199900,
        }),
      });
      if (res.success && res.data) {
        setStatusBanner(`Issued ${res.data.documentLabel} (${res.data.verificationCode})`);
        loadData();
      }
    } catch {
      setStatusBanner('API unreachable.');
    }
  };

  const triggerAgent = async (agent: MobileAgent) => {
    try {
      await mobileApiFetch('/agent-runs', {
        method: 'POST',
        body: JSON.stringify({
          agentId: agent.id,
          inputSummary: `Mobile trigger of ${agent.id} (${agent.name})`,
        }),
      });
      setStatusBanner(`Executed ${agent.id} ${agent.name}`);
    } catch {
      setStatusBanner(`Triggered ${agent.id} locally`);
    }
  };

  const startQrCheckout = async (opts: { invoiceId?: string; planId?: string }) => {
    try {
      const res = await mobileApiFetch<MobilePaymentOrder>('/payments/checkout', {
        method: 'POST',
        body: JSON.stringify({
          gatewayId: 'upi_qr',
          currency,
          ...opts,
        }),
      });
      if (res.success && res.data) {
        setActiveOrder(res.data);
        setStatusBanner(`QR Payment Order ${res.data.orderId} ready.`);
      }
    } catch {
      setStatusBanner('API unreachable.');
    }
  };

  const verifyQrOrder = async () => {
    if (!activeOrder) return;
    try {
      const res = await mobileApiFetch<MobilePaymentOrder>('/payments/verify', {
        method: 'POST',
        body: JSON.stringify({ orderId: activeOrder.orderId }),
      });
      if (res.success) {
        setStatusBanner(`Payment verified for ${activeOrder.orderId}!`);
        setActiveOrder(null);
        loadData();
      }
    } catch {
      setStatusBanner('Verification failed.');
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.brandTitle}>{authUser.name}</Text>
          <Text style={styles.brandSub}>
            {authUser.clientId ? `ID: ${authUser.clientId}` : authUser.role} • {currency}
          </Text>
        </View>
        <View style={styles.modeSwitch}>
          <TouchableOpacity onPress={handleMobileLogout} style={styles.modeBtn}>
            <Text style={styles.modeText}>Sign Out</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Currency Strip */}
      <View style={styles.currencyStrip}>
        {CURRENCIES.map((c) => (
          <TouchableOpacity
            key={c}
            onPress={() => setCurrency(c)}
            style={[styles.currPill, currency === c && styles.currPillActive]}
          >
            <Text style={[styles.currText, currency === c && styles.currTextActive]}>{c}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {statusBanner && (
        <View style={styles.banner}>
          <Text style={styles.bannerText}>{statusBanner}</Text>
        </View>
      )}

      {/* Body */}
      <ScrollView contentContainerStyle={styles.content}>
        {mode === 'autopilot' && (
          <View style={styles.section}>
            <View style={styles.card}>
              <Text style={styles.badge}>ZERO-TOUCH END-TO-END AUTOPILOT</Text>
              <Text style={styles.cardTitle}>1-Click Full Agency Provisioning</Text>
              <Text style={styles.cardSub}>
                Automatically qualifies lead, accepts proposal, issues & pays invoice, creates project + tasks, and generates Welcome Letter, MSA/NDA, SLA & Completion Certificate.
              </Text>
              <TextInput
                style={styles.input}
                value={autoClientName}
                onChangeText={setAutoClientName}
                placeholder="Client Name"
              />
              <TextInput
                style={styles.input}
                value={autoClientEmail}
                onChangeText={setAutoClientEmail}
                placeholder="Client Email"
              />
              <TextInput
                style={styles.input}
                value={autoCompany}
                onChangeText={setAutoCompany}
                placeholder="Company / Project"
              />
              <TouchableOpacity
                style={styles.primaryBtn}
                onPress={() => runAutopilot('plan-m-flagship-ai')}
              >
                <Text style={styles.primaryBtnText}>Run Autopilot (Flagship AI Growth OS)</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.outlineBtn}
                onPress={() => runAutopilot('plan-o-mobile-app')}
              >
                <Text style={styles.outlineBtnText}>Run Autopilot (One-Time Mobile App)</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {mode === 'client' && (
          <>
            {clientTab === 'Overview' && (
              <View style={styles.section}>
                <View style={styles.kpiRow}>
                  <View style={styles.kpiCard}>
                    <Text style={styles.kpiLabel}>Active Projects</Text>
                    <Text style={styles.kpiValue}>{projects.length}</Text>
                  </View>
                  <View style={styles.kpiCard}>
                    <Text style={styles.kpiLabel}>Issued Certs</Text>
                    <Text style={styles.kpiValue}>{documents.length}</Text>
                  </View>
                </View>
                {projects.map((p) => (
                  <View key={p.id} style={styles.card}>
                    <Text style={styles.badge}>{p.projectType}</Text>
                    <Text style={styles.cardTitle}>{p.name}</Text>
                    <Text style={styles.cardSub}>
                      Progress: {p.progressPercent}% • Target: {p.targetDeliveryDate}
                    </Text>
                  </View>
                ))}
              </View>
            )}

            {clientTab === 'Pricing A-Z' && (
              <View style={styles.section}>
                <View style={styles.actionRow}>
                  {(['all', 'monthly', 'one_time'] as const).map((f) => (
                    <TouchableOpacity
                      key={f}
                      style={[styles.currPill, billingFilter === f && styles.currPillActive]}
                      onPress={() => setBillingFilter(f)}
                    >
                      <Text style={[styles.currText, billingFilter === f && styles.currTextActive]}>
                        {f === 'all' ? 'All A-Z' : f === 'monthly' ? 'Monthly' : 'One-Time'}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
                {plans.map((plan) => (
                  <View key={plan.id} style={styles.card}>
                    <Text style={styles.badge}>
                      {plan.code} • {plan.billingCycle === 'one_time' ? 'ONE-TIME' : 'MONTHLY'}
                    </Text>
                    <Text style={styles.cardTitle}>{plan.name}</Text>
                    <Text style={styles.kpiValue}>{plan.formattedPrice}</Text>
                    <Text style={styles.cardSub}>{plan.tagline}</Text>
                    <TouchableOpacity
                      style={[styles.primaryBtn, { marginTop: 8 }]}
                      onPress={() => runAutopilot(plan.id)}
                    >
                      <Text style={styles.primaryBtnText}>Select & Auto-Provision</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}

            {clientTab === 'Approvals' && (
              <View style={styles.section}>
                {approvals.map((a) => (
                  <View key={a.id} style={styles.card}>
                    <Text style={styles.badge}>{a.status}</Text>
                    <Text style={styles.cardTitle}>{a.title}</Text>
                    <Text style={styles.cardSub}>{a.summary}</Text>
                    {a.status === 'pending' && (
                      <View style={styles.actionRow}>
                        <TouchableOpacity
                          style={styles.primaryBtn}
                          onPress={() => decideApproval(a.id, 'approved')}
                        >
                          <Text style={styles.primaryBtnText}>Approve</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.outlineBtn}
                          onPress={() => decideApproval(a.id, 'revision_requested')}
                        >
                          <Text style={styles.outlineBtnText}>Revise</Text>
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                ))}
              </View>
            )}

            {clientTab === 'Billing' && (
              <View style={styles.section}>
                {activeOrder && (
                  <View style={styles.card}>
                    <Text style={styles.badge}>QR PAYMENT ORDER • {activeOrder.orderId}</Text>
                    <Text style={styles.cardTitle}>
                      Pay {formatMobileMoney(activeOrder.amountMinor, activeOrder.currency)} via UPI / QR
                    </Text>
                    <Text style={styles.cardSub}>{activeOrder.qrPayload}</Text>
                    <View style={styles.actionRow}>
                      <TouchableOpacity style={styles.primaryBtn} onPress={verifyQrOrder}>
                        <Text style={styles.primaryBtnText}>Confirm & Verify Payment</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={styles.outlineBtn} onPress={() => setActiveOrder(null)}>
                        <Text style={styles.outlineBtnText}>Cancel</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}
                {invoices.map((inv) => (
                  <View key={inv.id} style={styles.card}>
                    <Text style={styles.badge}>
                      {inv.invoiceNumber} • {inv.status}
                    </Text>
                    <Text style={styles.cardTitle}>
                      {formatMobileMoney(inv.totalMinor, inv.currency as CurrencyCode)}
                    </Text>
                    <Text style={styles.cardSub}>
                      Ad Pass-Through: {formatMobileMoney(inv.adSpendPassThroughMinor, inv.currency as CurrencyCode)} • Agency Fee:{' '}
                      {formatMobileMoney(inv.agencyFeeMinor, inv.currency as CurrencyCode)}
                    </Text>
                    {inv.status !== 'paid' && (
                      <TouchableOpacity
                        style={[styles.primaryBtn, { marginTop: 8 }]}
                        onPress={() => startQrCheckout({ invoiceId: inv.id })}
                      >
                        <Text style={styles.primaryBtnText}>Pay via QR / UPI</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                ))}
              </View>
            )}

            {clientTab === 'Certs' && (
              <View style={styles.section}>
                <View style={styles.card}>
                  <Text style={styles.cardTitle}>Instant Certificate & Letter Generator</Text>
                  <View style={styles.actionRow}>
                    <TouchableOpacity
                      style={styles.primaryBtn}
                      onPress={() => generateQuickCertificate('project_completion_certificate')}
                    >
                      <Text style={styles.primaryBtnText}>Completion Cert</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.outlineBtn}
                      onPress={() => generateQuickCertificate('offer_letter')}
                    >
                      <Text style={styles.outlineBtnText}>Offer Letter</Text>
                    </TouchableOpacity>
                  </View>
                </View>
                {documents.map((doc) => (
                  <View key={doc.id} style={styles.card}>
                    <Text style={styles.badge}>{doc.verificationCode}</Text>
                    <Text style={styles.cardTitle}>{doc.documentLabel}</Text>
                    <Text style={styles.cardSub}>
                      {doc.recipientName} • {doc.recipientRoleOrCompany} ({doc.issueDate})
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </>
        )}

        {mode === 'employee' && (
          <>
            {employeeTab === 'Tasks' && (
              <View style={styles.section}>
                {tasks.map((t) => (
                  <View key={t.id} style={styles.card}>
                    <Text style={styles.badge}>
                      {t.department} • {t.status}
                    </Text>
                    <Text style={styles.cardTitle}>{t.title}</Text>
                    <View style={styles.actionRow}>
                      <TouchableOpacity
                        style={styles.primaryBtn}
                        onPress={() => advanceTask(t.id, 'Done')}
                      >
                        <Text style={styles.primaryBtnText}>Mark Done</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.outlineBtn}
                        onPress={() => advanceTask(t.id, 'Review')}
                      >
                        <Text style={styles.outlineBtnText}>Send to Review</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </View>
            )}

            {employeeTab === 'AI Agents' && (
              <View style={styles.section}>
                {agents.map((ag) => (
                  <View key={ag.id} style={styles.card}>
                    <Text style={styles.badge}>{ag.id} • {ag.department}</Text>
                    <Text style={styles.cardTitle}>{ag.name}</Text>
                    <Text style={styles.cardSub}>{ag.responsibility}</Text>
                    <TouchableOpacity
                      style={[styles.primaryBtn, { marginTop: 8 }]}
                      onPress={() => triggerAgent(ag)}
                    >
                      <Text style={styles.primaryBtnText}>Run Agent</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}

            {employeeTab === 'Certs' && (
              <View style={styles.section}>
                {documents.map((doc) => (
                  <View key={doc.id} style={styles.card}>
                    <Text style={styles.badge}>{doc.verificationCode}</Text>
                    <Text style={styles.cardTitle}>{doc.documentLabel}</Text>
                    <Text style={styles.cardSub}>{doc.recipientName} • {doc.issueDate}</Text>
                  </View>
                ))}
              </View>
            )}

            {employeeTab === 'Attendance' && (
              <View style={styles.section}>
                <View style={styles.card}>
                  <Text style={styles.badge}>{attendance}</Text>
                  <Text style={styles.cardTitle}>Daily Attendance & Time Tracking</Text>
                  <TouchableOpacity
                    style={[styles.primaryBtn, { marginTop: 12 }]}
                    onPress={() =>
                      setAttendance((s) =>
                        s === 'Checked Out' ? 'Checked In (Remote)' : 'Checked Out'
                      )
                    }
                  >
                    <Text style={styles.primaryBtnText}>
                      {attendance === 'Checked Out' ? 'Check In' : 'Check Out'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {employeeTab === 'Team' && (
              <View style={styles.section}>
                {employees.map((emp) => (
                  <View key={emp.id} style={styles.card}>
                    <Text style={styles.cardTitle}>
                      {emp.name} — {emp.title}
                    </Text>
                    <Text style={styles.cardSub}>
                      {emp.department} • {emp.country} • {emp.attendanceStatus}
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </>
        )}
      </ScrollView>

      {/* Bottom Tab Navigation */}
      {mode !== 'autopilot' && (
        <View style={styles.tabBar}>
          {(mode === 'client'
            ? (['Overview', 'Pricing A-Z', 'Approvals', 'Billing', 'Certs'] as ClientTab[])
            : (['Tasks', 'AI Agents', 'Certs', 'Attendance', 'Team'] as EmployeeTab[])
          ).map((tab) => {
            const active = mode === 'client' ? clientTab === tab : employeeTab === tab;
            return (
              <TouchableOpacity
                key={tab}
                style={styles.tabItem}
                onPress={() =>
                  mode === 'client'
                    ? setClientTab(tab as ClientTab)
                    : setEmployeeTab(tab as EmployeeTab)
                }
              >
                <Text style={[styles.tabText, active && styles.tabTextActive]}>{tab}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F7F9FC' },
  header: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5EAF1',
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brandTitle: { fontSize: 16, fontWeight: '800', color: '#142C4B' },
  brandSub: { fontSize: 11, color: '#5A6B82' },
  modeSwitch: {
    flexDirection: 'row',
    backgroundColor: '#EAF1FA',
    borderRadius: 8,
    padding: 3,
  },
  modeBtn: { paddingHorizontal: 8, paddingVertical: 5, borderRadius: 6 },
  modeBtnActive: { backgroundColor: '#142C4B' },
  modeText: { fontSize: 11, fontWeight: '700', color: '#142C4B' },
  modeTextActive: { color: '#FFFFFF' },
  currencyStrip: {
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5EAF1',
  },
  currPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#E5EAF1',
    backgroundColor: '#FFFFFF',
  },
  currPillActive: {
    backgroundColor: '#142C4B',
    borderColor: '#142C4B',
  },
  currText: { fontSize: 11, fontWeight: '700', color: '#142C4B' },
  currTextActive: { color: '#FFFFFF' },
  banner: {
    backgroundColor: '#E6F4EA',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#B7DFC1',
  },
  bannerText: { fontSize: 12, fontWeight: '700', color: '#0D652D' },
  content: { padding: 16, gap: 12 },
  section: { gap: 12 },
  kpiRow: { flexDirection: 'row', gap: 12 },
  kpiCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5EAF1',
    padding: 16,
  },
  kpiLabel: { fontSize: 12, color: '#5A6B82' },
  kpiValue: { fontSize: 22, fontWeight: '800', color: '#142C4B', marginTop: 4 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5EAF1',
    padding: 16,
    gap: 6,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: '#EAF1FA',
    color: '#142C4B',
    fontSize: 11,
    fontWeight: '700',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#142C4B' },
  cardSub: { fontSize: 13, color: '#5A6B82', lineHeight: 18 },
  input: {
    borderWidth: 1,
    borderColor: '#E5EAF1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    color: '#202B3A',
    backgroundColor: '#FFFFFF',
    marginTop: 4,
  },
  actionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 },
  primaryBtn: {
    backgroundColor: '#356FC1',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  outlineBtn: {
    borderWidth: 1,
    borderColor: '#E5EAF1',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  outlineBtnText: { color: '#142C4B', fontSize: 13, fontWeight: '700' },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5EAF1',
    paddingVertical: 10,
    paddingHorizontal: 6,
  },
  tabItem: { flex: 1, alignItems: 'center', paddingVertical: 4 },
  tabText: { fontSize: 11, fontWeight: '700', color: '#5A6B82' },
  tabTextActive: { color: '#356FC1' },
});
