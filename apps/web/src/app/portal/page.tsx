'use client';

import Link from 'next/link';
import React, { useEffect, useState } from 'react';
import { ApprovalItem, AuthUser, GeneratedDocument, Invoice, Project, SupportTicket } from '@agency/types';
import { Award, CheckCircle2, CreditCard, LifeBuoy, Lock, QrCode, ShieldAlert, XCircle } from 'lucide-react';
import { PaymentCheckoutModal } from '../../components/PaymentCheckoutModal';
import { apiFetch, formatMoney } from '../../lib/api';

export default function ClientPortalPage() {
  const [me, setMe] = useState<AuthUser | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [approvals, setApprovals] = useState<ApprovalItem[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [documents, setDocuments] = useState<GeneratedDocument[]>([]);
  const [ticketSubject, setTicketSubject] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [checkoutInvoice, setCheckoutInvoice] = useState<Invoice | null>(null);

  const loadData = async () => {
    try {
      const [u, p, a, i, t, d] = await Promise.all([
        apiFetch<AuthUser>('/users/me'),
        apiFetch<Project[]>('/projects'),
        apiFetch<ApprovalItem[]>('/approvals'),
        apiFetch<Invoice[]>('/invoices'),
        apiFetch<SupportTicket[]>('/tickets'),
        apiFetch<GeneratedDocument[]>('/documents'),
      ]);
      if (u.success && u.data) setMe(u.data);
      if (p.success && p.data) setProjects(p.data);
      if (a.success && a.data) setApprovals(a.data);
      if (i.success && i.data) setInvoices(i.data);
      if (t.success && t.data) setTickets(t.data);
      if (d.success && d.data) setDocuments(d.data);
    } catch {
      // ignore if API offline
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleApprovalDecision = async (id: string, decision: 'approved' | 'revision_requested') => {
    const res = await apiFetch<ApprovalItem>(`/approvals/${id}/decision`, {
      method: 'POST',
      body: JSON.stringify({ decision }),
    });
    if (res.success) {
      setStatusMessage(`Approval ${id} marked as ${decision}.`);
      loadData();
    }
  };

  const handlePayInvoice = async (id: string) => {
    const res = await apiFetch<Invoice>(`/invoices/${id}/pay`, { method: 'POST' });
    if (res.success) {
      setStatusMessage(`Payment reconciled for invoice ${res.data?.invoiceNumber}.`);
      loadData();
    }
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketSubject.trim()) return;
    const res = await apiFetch<SupportTicket>('/tickets', {
      method: 'POST',
      body: JSON.stringify({ subject: ticketSubject, priority: 'high' }),
    });
    if (res.success) {
      setTicketSubject('');
      setStatusMessage('Support ticket created & triaged by AG-043.');
      loadData();
    }
  };

  return (
    <div className="container-page" style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-wrap', gap: 12 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
            <span className="badge badge-success"><Lock size={12} /> Personal Isolated Dashboard</span>
            {me?.clientId && <span className="badge mono">ID: {me.clientId}</span>}
          </div>
          <h1 style={{ margin: '0 0 6px', fontSize: 28, color: 'var(--color-navy)' }}>
            {me ? `${me.name} — Personal Portal` : 'Personal Client Portal'}
          </h1>
          <p style={{ margin: 0, fontSize: 14, color: 'var(--color-muted)' }}>
            Only your own projects, approvals, invoices, QR payments, and certificates are visible here.
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {statusMessage && <span className="badge badge-success">{statusMessage}</span>}
          <Link href="/login" className="btn btn-outline" style={{ fontSize: 12 }}>
            Switch ID / Sign In
          </Link>
        </div>
      </div>

      {/* Projects */}
      <section>
        <h2 style={{ margin: '0 0 12px', fontSize: 18, color: 'var(--color-navy)' }}>
          Active Projects ({projects.length})
        </h2>
        <div className="grid-responsive grid-responsive-2">
          {projects.map((p) => (
            <div key={p.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="badge">{p.projectType}</span>
                <span className="badge badge-success">{p.status}</span>
              </div>
              <h3 style={{ margin: 0, fontSize: 16, color: 'var(--color-navy)' }}>{p.name}</h3>
              <div style={{ fontSize: 13, color: 'var(--color-muted)' }}>
                Client: {p.clientName} • Target: {p.targetDeliveryDate}
              </div>
              <div style={{ background: 'var(--color-canvas)', borderRadius: 999, height: 8, overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${p.progressPercent}%`,
                    height: '100%',
                    background: 'var(--color-primary)',
                  }}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 600 }}>
                <span>Progress: {p.progressPercent}%</span>
                <span className="tabular-nums">Budget: {formatMoney(p.budgetMinor, p.currency)}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Approval Center */}
      <section>
        <h2 style={{ margin: '0 0 12px', fontSize: 18, color: 'var(--color-navy)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <ShieldAlert size={18} color="var(--color-primary)" /> Client & Creative Approval Queue
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {approvals.map((a) => (
            <div
              key={a.id}
              className="card"
              style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 16, alignItems: 'center' }}
            >
              <div style={{ flex: '1 1 320px', display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span className="badge">{a.resourceType}</span>
                  <span className={`badge ${a.status === 'approved' ? 'badge-success' : a.status === 'pending' ? 'badge-warning' : 'badge-danger'}`}>
                    {a.status}
                  </span>
                </div>
                <strong style={{ fontSize: 15, color: 'var(--color-navy)' }}>{a.title}</strong>
                <span style={{ fontSize: 13, color: 'var(--color-muted)' }}>{a.summary}</span>
                <span style={{ fontSize: 12, color: 'var(--color-muted)' }}>Requested by: {a.requestedBy}</span>
              </div>
              {a.status === 'pending' && (
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ fontSize: 13 }}
                    onClick={() => handleApprovalDecision(a.id, 'approved')}
                  >
                    <CheckCircle2 size={15} /> Approve
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline"
                    style={{ fontSize: 13 }}
                    onClick={() => handleApprovalDecision(a.id, 'revision_requested')}
                  >
                    <XCircle size={15} /> Request Revision
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Billing & Invoices (Ad Pass-Through vs Agency Fee) */}
      <section>
        <h2 style={{ margin: '0 0 12px', fontSize: 18, color: 'var(--color-navy)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <CreditCard size={18} color="var(--color-primary)" /> Invoices & Billing
        </h2>
        <div className="card table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Invoice #</th>
                <th>Ad Spend Pass-Through</th>
                <th>Agency Fee</th>
                <th>Total</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv.id}>
                  <td className="mono">{inv.invoiceNumber}</td>
                  <td className="tabular-nums">{formatMoney(inv.adSpendPassThroughMinor, inv.currency)}</td>
                  <td className="tabular-nums">{formatMoney(inv.agencyFeeMinor, inv.currency)}</td>
                  <td className="tabular-nums" style={{ fontWeight: 700 }}>{formatMoney(inv.totalMinor, inv.currency)}</td>
                  <td>
                    <span className={`badge ${inv.status === 'paid' ? 'badge-success' : 'badge-warning'}`}>
                      {inv.status}
                    </span>
                  </td>
                  <td>
                    {inv.status !== 'paid' ? (
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          type="button"
                          className="btn btn-primary"
                          style={{ padding: '6px 12px', fontSize: 12 }}
                          onClick={() => setCheckoutInvoice(inv)}
                        >
                          <QrCode size={14} /> Pay via QR / Gateway
                        </button>
                      </div>
                    ) : (
                      <span style={{ fontSize: 12, color: 'var(--color-muted)' }}>Settled</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Support Tickets */}
      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: 'var(--color-navy)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <LifeBuoy size={18} color="var(--color-primary)" /> Support & SLA Desk
        </h2>
        <form onSubmit={handleCreateTicket} style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <input
            className="input"
            style={{ flex: '1 1 260px' }}
            placeholder="Describe a support request or change..."
            value={ticketSubject}
            onChange={(e) => setTicketSubject(e.target.value)}
          />
          <button type="submit" className="btn btn-navy">
            Create Ticket
          </button>
        </form>
        {tickets.map((t) => (
          <div
            key={t.id}
            style={{
              border: '1px solid var(--color-border)',
              borderRadius: 10,
              padding: 14,
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
              <strong style={{ fontSize: 14 }}>{t.subject}</strong>
              <span className="badge">SLA: {t.slaRemainingMinutes}m remaining</span>
            </div>
            {t.aiDraftReply && (
              <div style={{ fontSize: 12, color: 'var(--color-muted)', background: 'var(--color-canvas)', padding: 8, borderRadius: 6 }}>
                {t.aiDraftReply}
              </div>
            )}
          </div>
        ))}
      </section>

      {/* Personal Letters & Certificates */}
      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <h2 style={{ margin: 0, fontSize: 18, color: 'var(--color-navy)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Award size={18} color="var(--color-primary)" /> My Letters, Contracts & Certificates ({documents.length})
          </h2>
          <Link href="/documents" className="btn btn-outline" style={{ fontSize: 12 }}>
            Open Certificate Studio
          </Link>
        </div>
        {documents.length === 0 ? (
          <div style={{ fontSize: 13, color: 'var(--color-muted)' }}>
            No certificates issued for this Client ID yet.
          </div>
        ) : (
          <div className="grid-responsive grid-responsive-2">
            {documents.map((doc) => (
              <div key={doc.id} style={{ border: '1px solid var(--color-border)', borderRadius: 10, padding: 12 }}>
                <div className="mono" style={{ fontSize: 11.5, color: 'var(--color-primary)', fontWeight: 700 }}>
                  {doc.verificationCode}
                </div>
                <strong style={{ fontSize: 14, color: 'var(--color-navy)' }}>{doc.documentLabel}</strong>
                <div style={{ fontSize: 12, color: 'var(--color-muted)', marginTop: 2 }}>
                  {doc.recipientRoleOrCompany} • Issued {doc.issueDate}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <PaymentCheckoutModal
        isOpen={Boolean(checkoutInvoice)}
        onClose={() => setCheckoutInvoice(null)}
        title={checkoutInvoice ? `Pay Invoice ${checkoutInvoice.invoiceNumber}` : 'Pay Invoice'}
        invoiceId={checkoutInvoice?.id}
        currency={checkoutInvoice?.currency || 'USD'}
        onSuccess={() => {
          setStatusMessage(`Payment verified for ${checkoutInvoice?.invoiceNumber}.`);
          loadData();
        }}
      />
    </div>
  );
}
