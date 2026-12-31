import React from 'react';
import { ShieldCheck } from 'lucide-react';

export default function PrivacyPolicyPage() {
  return (
    <div className="container-page" style={{ maxWidth: 920, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <span className="badge badge-success" style={{ width: 'fit-content' }}>
          <ShieldCheck size={13} /> DPDP Act & Rules 2025 • GDPR • UK GDPR • UAE PDPL • CCPA
        </span>
        <h1 style={{ margin: 0, fontSize: 28, color: 'var(--color-navy)' }}>
          Global Privacy & Data Protection Policy
        </h1>
        <p style={{ margin: 0, fontSize: 14, color: 'var(--color-muted)', lineHeight: 1.65 }}>
          Effective Date: January 1, 2027. Global Agency OS enforces strict tenant and client isolation, scrypt password hashing, 1-ID-1-session cryptographic tokens, and append-only audit logging.
        </p>
        <h2 style={{ fontSize: 17, color: 'var(--color-navy)', margin: '8px 0 0' }}>1. DPDP Act & Rules 2025 (India) & Global Privacy</h2>
        <p style={{ margin: 0, fontSize: 13.5, color: 'var(--color-text)', lineHeight: 1.6 }}>
          Personal data collected for digital marketing, software delivery, or statutory HR/payroll (Offer Letters, Salary Slips, EPF, TDS Form 16/24Q) is processed strictly for lawful purposes with explicit consent or employment-related legitimate use under Section 7.
        </p>
        <h2 style={{ fontSize: 17, color: 'var(--color-navy)', margin: '8px 0 0' }}>2. Data Principal Rights & Breach Notification</h2>
        <p style={{ margin: 0, fontSize: 13.5, color: 'var(--color-text)', lineHeight: 1.6 }}>
          Clients and employees have the right to access, correct, or request erasure of personal records (subject to statutory tax and labor retention laws). Security incidents are governed by 72-hour statutory reporting protocols.
        </p>
        <h2 style={{ fontSize: 17, color: 'var(--color-navy)', margin: '8px 0 0' }}>3. Client Portal Isolation</h2>
        <p style={{ margin: 0, fontSize: 13.5, color: 'var(--color-text)', lineHeight: 1.6 }}>
          Every client account is bound to a unique Client ID. Cross-client access to projects, invoices, approvals, or certificates is blocked at both API and UI layers.
        </p>
      </div>
    </div>
  );
}
