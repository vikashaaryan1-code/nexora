'use client';

import React, { useEffect, useState } from 'react';
import { Calculator, CheckCircle2, Lock, ShieldCheck, Wallet } from 'lucide-react';
import { apiFetch, formatMoney } from '../../lib/api';

interface PayrollBatch {
  id: string;
  period: string;
  branchCode: string;
  employeeCount: number;
  grossInrMinor: number;
  deductionsInrMinor: number;
  netPayableInrMinor: number;
  status: string;
  makerName?: string;
  approverName?: string;
}

interface CommissionRecord {
  id: string;
  earnerName: string;
  planName: string;
  collectedFeeInrMinor: number;
  refundOrPassThroughMinor: number;
  eligibleBaseMinor: number;
  ratePercent: number;
  commissionMinor: number;
  status: string;
}

export default function PayrollAndCommissionsPage() {
  const [batches, setBatches] = useState<PayrollBatch[]>([]);
  const [commissions, setCommissions] = useState<CommissionRecord[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const [earnerName, setEarnerName] = useState('Kabir Malhotra');
  const [collectedMajor, setCollectedMajor] = useState('100000');
  const [refundMajor, setRefundMajor] = useState('20000');
  const [ratePct, setRatePct] = useState('5');

  const load = () => {
    apiFetch<{ batches: PayrollBatch[]; commissions: CommissionRecord[] }>('/prd/payroll')
      .then((res) => {
        if (res.success && res.data) {
          setBatches(res.data.batches);
          setCommissions(res.data.commissions);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const handlePayrollAction = async (id: string, action: 'approve' | 'pay_lock') => {
    setErr(null);
    setMsg(null);
    const res = await apiFetch(`/prd/payroll/${id}/advance`, {
      method: 'POST',
      body: JSON.stringify({ action }),
    });
    if (res.success) {
      setMsg(`Payroll batch ${id} updated (${action}).`);
      load();
    } else {
      setErr(res.error?.message || 'Action blocked.');
    }
  };

  const handleCalcCommission = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch('/prd/commissions/calculate', {
      method: 'POST',
      body: JSON.stringify({
        earnerName,
        planName: `Net Collected Revenue Plan (${ratePct}%)`,
        collectedFeeInrMinor: Math.round(Number(collectedMajor || 0) * 100),
        refundOrPassThroughMinor: Math.round(Number(refundMajor || 0) * 100),
        ratePercent: Number(ratePct || 5),
      }),
    });
    if (res.success) {
      setMsg('Commission calculated & logged on Net Collected Revenue.');
      load();
    }
  };

  return (
    <div className="container-page" style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
        <div>
          <span className="badge"><Wallet size={13} /> Master PRD Section 7.4 &amp; 8 • Maker-Checker Controls</span>
          <h1 style={{ margin: '8px 0 4px', fontSize: 28, color: 'var(--color-navy)' }}>
            Payroll Centre &amp; Commission Ledger
          </h1>
          <p style={{ margin: 0, fontSize: 14, color: 'var(--color-muted)' }}>
            Strict Maker-Checker separation (Maker cannot approve own batch) + Net-Collected Revenue Commission Engine.
          </p>
        </div>
        {msg && <span className="badge badge-success">{msg}</span>}
        {err && <span className="badge badge-danger">{err}</span>}
      </div>

      {/* Payroll Batches */}
      <section className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: 'var(--color-navy)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <ShieldCheck size={18} color="var(--color-primary)" /> Payroll Batches (Maker-Checker &amp; Lock)
        </h2>
        {batches.map((b) => (
          <div key={b.id} className="card" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 14, alignItems: 'center' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span className="badge mono">{b.period}</span>
                <span className={`badge ${b.status === 'paid_locked' ? 'badge-success' : 'badge-warning'}`}>{b.status}</span>
              </div>
              <strong style={{ fontSize: 16, color: 'var(--color-navy)' }}>{b.branchCode} ({b.employeeCount} Employees)</strong>
              <div style={{ fontSize: 13, color: 'var(--color-muted)' }}>
                Gross: {formatMoney(b.grossInrMinor, 'INR')} • Deductions: {formatMoney(b.deductionsInrMinor, 'INR')} • Net Payable: <strong>{formatMoney(b.netPayableInrMinor, 'INR')}</strong>
              </div>
              <div style={{ fontSize: 12, color: 'var(--color-muted)' }}>
                Maker: {b.makerName || 'System'} {b.approverName ? `• Approver: ${b.approverName}` : ''}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              {b.status === 'maker_submitted' && (
                <button type="button" className="btn btn-primary" style={{ fontSize: 12.5 }} onClick={() => handlePayrollAction(b.id, 'approve')}>
                  <CheckCircle2 size={14} /> Approver Sign-Off
                </button>
              )}
              {b.status === 'approved' && (
                <button type="button" className="btn btn-navy" style={{ fontSize: 12.5 }} onClick={() => handlePayrollAction(b.id, 'pay_lock')}>
                  <Lock size={14} /> Release Payment &amp; Lock
                </button>
              )}
            </div>
          </div>
        ))}
      </section>

      {/* Commission Calculator & Ledger */}
      <div className="grid-responsive grid-responsive-2">
        <section className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 style={{ margin: 0, fontSize: 18, color: 'var(--color-navy)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Calculator size={18} color="var(--color-primary)" /> Net-Collected Commission Calculator
          </h2>
          <p style={{ margin: 0, fontSize: 12.5, color: 'var(--color-muted)' }}>
            PRD 8.1: Commission is calculated strictly on Net Collected Service Revenue (excluding GST, refunds &amp; pass-through ad spend).
          </p>
          <form onSubmit={handleCalcCommission} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <input className="input" required placeholder="Earner Name" value={earnerName} onChange={(e) => setEarnerName(e.target.value)} />
            <div className="grid-responsive grid-responsive-3">
              <div>
                <label style={{ fontSize: 11.5, fontWeight: 600 }}>Collected Fee (₹)</label>
                <input className="input" type="number" value={collectedMajor} onChange={(e) => setCollectedMajor(e.target.value)} />
              </div>
              <div>
                <label style={{ fontSize: 11.5, fontWeight: 600 }}>Refund / Pass-Through (₹)</label>
                <input className="input" type="number" value={refundMajor} onChange={(e) => setRefundMajor(e.target.value)} />
              </div>
              <div>
                <label style={{ fontSize: 11.5, fontWeight: 600 }}>Rate (%)</label>
                <input className="input" type="number" min={1} max={25} value={ratePct} onChange={(e) => setRatePct(e.target.value)} />
              </div>
            </div>
            <button type="submit" className="btn btn-primary">Calculate &amp; Log Commission</button>
          </form>
        </section>

        <section className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h2 style={{ margin: 0, fontSize: 18, color: 'var(--color-navy)' }}>
            Commission Ledger ({commissions.length})
          </h2>
          {commissions.map((c) => (
            <div key={c.id} className="card" style={{ padding: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: 14, color: 'var(--color-navy)' }}>{c.earnerName}</strong>
                <span className="badge badge-success">{c.status}</span>
              </div>
              <div style={{ fontSize: 12, color: 'var(--color-muted)', marginTop: 4 }}>
                Eligible Base: {formatMoney(c.eligibleBaseMinor, 'INR')} × {c.ratePercent}% = <strong style={{ color: 'var(--color-primary)' }}>{formatMoney(c.commissionMinor, 'INR')}</strong>
              </div>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
