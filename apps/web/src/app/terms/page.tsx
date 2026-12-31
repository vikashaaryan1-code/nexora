import React from 'react';
import { FileCheck2 } from 'lucide-react';

export default function TermsPage() {
  return (
    <div className="container-page" style={{ maxWidth: 920, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <span className="badge" style={{ width: 'fit-content' }}>
          <FileCheck2 size={13} /> Master Services Agreement (MSA) & SLA
        </span>
        <h1 style={{ margin: 0, fontSize: 28, color: 'var(--color-navy)' }}>
          Terms of Service, SLA & Intellectual Property
        </h1>
        <p style={{ margin: 0, fontSize: 14, color: 'var(--color-muted)', lineHeight: 1.65 }}>
          Effective Date: January 1, 2027. Governs all Monthly Retainers, One-Time Packages, Custom Software/Mobile App builds, and AI Automation services.
        </p>
        <h2 style={{ fontSize: 17, color: 'var(--color-navy)', margin: '8px 0 0' }}>1. Transparent Fee & Ad Spend Separation</h2>
        <p style={{ margin: 0, fontSize: 13.5, color: 'var(--color-text)', lineHeight: 1.6 }}>
          Agency service fees and client paid media ad spend pass-through are itemized separately on every invoice and multi-currency quote.
        </p>
        <h2 style={{ fontSize: 17, color: 'var(--color-navy)', margin: '8px 0 0' }}>2. Intellectual Property & Handover</h2>
        <p style={{ margin: 0, fontSize: 13.5, color: 'var(--color-text)', lineHeight: 1.6 }}>
          Upon full milestone settlement, 100% of custom source code, creative assets, and deliverables transfer to the client along with a verifiable Project Completion & IP Handover Certificate.
        </p>
        <h2 style={{ fontSize: 17, color: 'var(--color-navy)', margin: '8px 0 0' }}>3. Payment Gateways & QR Settlement</h2>
        <p style={{ margin: 0, fontSize: 13.5, color: 'var(--color-text)', lineHeight: 1.6 }}>
          Payments via UPI/Dynamic QR, Razorpay, Stripe, PayPal, Cashfree, PhonePe, or Bank Wire are reconciled against unique order IDs and immutable audit logs.
        </p>
      </div>
    </div>
  );
}
