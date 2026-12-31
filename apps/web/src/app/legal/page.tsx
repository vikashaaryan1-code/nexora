'use client';

import React from 'react';
import { Shield } from 'lucide-react';

export default function LegalPage() {
  return (
    <div className="container-page" style={{ maxWidth: 880, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <span className="badge" style={{ width: 'fit-content' }}><Shield size={13} /> PUB-15 • Legal & Global Privacy</span>
        <h1 style={{ margin: 0, fontSize: 28, color: 'var(--color-navy)' }}>
          Privacy Policy, Terms & Compliance Architecture
        </h1>
        <p style={{ margin: 0, fontSize: 14, color: 'var(--color-muted)', lineHeight: 1.6 }}>
          Designed for alignment with India DPDP Act & Rules 2025, EU GDPR / UK GDPR, California
          CCPA/CPRA, and UAE Personal Data Protection Law.
        </p>
      </div>

      <div className="card">
        <h2 style={{ margin: '0 0 8px', fontSize: 17, color: 'var(--color-navy)' }}>1. Tenant Data Isolation & AI Boundaries</h2>
        <p style={{ margin: 0, fontSize: 13, color: 'var(--color-muted)', lineHeight: 1.6 }}>
          Client files, CRM leads, invoices, and AI knowledge spaces are isolated per tenant.
          Retrieved documents are treated as untrusted input with strict tool allowlists and human
          approval gates for financial and publishing actions.
        </p>
      </div>

      <div className="card">
        <h2 style={{ margin: '0 0 8px', fontSize: 17, color: 'var(--color-navy)' }}>2. Commercial & Billing Transparency</h2>
        <p style={{ margin: 0, fontSize: 13, color: 'var(--color-muted)', lineHeight: 1.6 }}>
          Client advertising media spend is tracked separately from agency management fees. Quotes
          and contracts are versioned commercial documents and are never silently overwritten.
        </p>
      </div>
    </div>
  );
}
