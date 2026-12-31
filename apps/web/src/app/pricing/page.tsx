'use client';

import Link from 'next/link';
import React, { useEffect, useState } from 'react';
import { AutopilotRunResult, BillingCycle, CurrencyCode, PricingPlan } from '@agency/types';
import {
  ArrowRight,
  Award,
  Bot,
  CheckCircle2,
  CreditCard,
  QrCode,
  Rocket,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import { PaymentCheckoutModal } from '../../components/PaymentCheckoutModal';
import { LaunchShowcaseSlider } from '../../components/LaunchShowcaseSlider';
import { apiFetch, getStoredCurrency } from '../../lib/api';

interface EnrichedPricingPlan extends PricingPlan {
  displayCurrency: CurrencyCode;
  convertedPriceMinor: number;
  formattedPrice: string;
  formattedAnnualMonthlyPrice: string;
}

const CATEGORIES = [
  { id: 'all', label: 'All Categories' },
  { id: 'growth_marketing', label: 'SEO & Growth' },
  { id: 'social_creative', label: 'Social & Brand' },
  { id: 'paid_ads', label: 'Paid Ads & Spy' },
  { id: 'web_ecommerce', label: 'Web & E-Commerce' },
  { id: 'mobile_software', label: 'Mobile & SaaS' },
  { id: 'ai_automation', label: 'AI Automation' },
  { id: 'security_cloud', label: 'Cloud & Security' },
  { id: 'enterprise_suite', label: 'Enterprise Suite' },
];

export default function PricingAToZPage() {
  const [plans, setPlans] = useState<EnrichedPricingPlan[]>([]);
  const [billingFilter, setBillingFilter] = useState<'all' | BillingCycle>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [annualBilling, setAnnualBilling] = useState<boolean>(false);
  const [couponInput, setCouponInput] = useState('');
  const [appliedDiscountPct, setAppliedDiscountPct] = useState<number>(0);
  const [couponMsg, setCouponMsg] = useState<string | null>(null);

  // Zero-Touch Autopilot Modal State
  const [selectedPlan, setSelectedPlan] = useState<EnrichedPricingPlan | null>(null);
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [company, setCompany] = useState('');
  const [autoComplete, setAutoComplete] = useState(true);
  const [runningAutopilot, setRunningAutopilot] = useState(false);
  const [autopilotResult, setAutopilotResult] = useState<AutopilotRunResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [checkoutPlan, setCheckoutPlan] = useState<EnrichedPricingPlan | null>(null);

  const loadPlans = (curr: CurrencyCode, cycle: 'all' | BillingCycle, cat: string) => {
    const params = new URLSearchParams({
      currency: curr,
      billingCycle: cycle,
      category: cat,
    });
    apiFetch<EnrichedPricingPlan[]>(`/pricing-plans?${params.toString()}`, {}, false)
      .then((res) => {
        if (res.success && res.data) setPlans(res.data);
      })
      .catch(() => {});
  };

  useEffect(() => {
    const initial = getStoredCurrency();
    setCurrency(initial);
    loadPlans(initial, billingFilter, categoryFilter);

    const onCurrChange = (e: Event) => {
      const next = (e as CustomEvent<CurrencyCode>).detail;
      setCurrency(next);
      loadPlans(next, billingFilter, categoryFilter);
    };
    window.addEventListener('agency:currency-changed', onCurrChange);
    const handleApplyCoupon = async (codeToTry?: string) => {
    const code = (codeToTry ?? couponInput).trim().toUpperCase();
    if (!code) return;
    try {
      const res = await apiFetch<{ code: string; discountPercent: number; label: string }>(
        '/coupons/validate',
        { method: 'POST', body: JSON.stringify({ code }) },
        false
      );
      if (res.success && res.data) {
        setCouponInput(res.data.code);
        setAppliedDiscountPct(res.data.discountPercent);
        setCouponMsg(`Applied ${res.data.code}: ${res.data.discountPercent}% OFF!`);
      } else {
        setAppliedDiscountPct(0);
        setCouponMsg(res.error?.message || 'Invalid coupon.');
      }
    } catch {
      setCouponMsg('API unreachable.');
    }
  };

  return () => window.removeEventListener('agency:currency-changed', onCurrChange);
  }, []);

  useEffect(() => {
    loadPlans(currency, billingFilter, categoryFilter);
  }, [currency, billingFilter, categoryFilter]);

  const handleRunAutopilot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlan) return;
    setRunningAutopilot(true);
    setErrorMsg(null);
    setAutopilotResult(null);
    try {
      const res = await apiFetch<AutopilotRunResult>('/automations/autopilot', {
        method: 'POST',
        body: JSON.stringify({
          clientName,
          clientEmail,
          company,
          planId: selectedPlan.id,
          currency,
          country: currency === 'INR' ? 'IN' : currency === 'AED' ? 'UAE' : currency === 'GBP' ? 'UK' : currency === 'EUR' ? 'EU' : 'US',
          autoMarkCompleted: autoComplete,
        }),
      });
      if (res.success && res.data) {
        setAutopilotResult(res.data);
      } else {
        setErrorMsg(res.error?.message || 'Autopilot failed. Ensure API server is running.');
      }
    } catch {
      setErrorMsg('API server is unreachable. Start @agency/api on port 4000.');
    } finally {
      setRunningAutopilot(false);
    }
  };

  const handleApplyCoupon = async (codeToTry?: string) => {
    const code = (codeToTry ?? couponInput).trim().toUpperCase();
    if (!code) return;
    try {
      const res = await apiFetch<{ code: string; discountPercent: number; label: string }>(
        '/coupons/validate',
        { method: 'POST', body: JSON.stringify({ code }) },
        false
      );
      if (res.success && res.data) {
        setCouponInput(res.data.code);
        setAppliedDiscountPct(res.data.discountPercent);
        setCouponMsg(`Applied ${res.data.code}: ${res.data.discountPercent}% OFF!`);
      } else {
        setAppliedDiscountPct(0);
        setCouponMsg(res.error?.message || 'Invalid coupon.');
      }
    } catch {
      setCouponMsg('API unreachable.');
    }
  };

  return (
    <div className="container-page" style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      {/* Hero Header */}
      <section
        className="panel"
        style={{
          background: 'linear-gradient(135deg, #142C4B 0%, #234B82 60%, #356FC1 100%)',
          color: '#ffffff',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 20,
        }}
      >
        <div style={{ maxWidth: 720 }}>
          <span
            className="badge"
            style={{ background: 'rgba(255,255,255,0.16)', color: '#fff', border: '1px solid rgba(255,255,255,0.25)' }}
          >
            <Sparkles size={13} /> A-to-Z Global Pricing Matrix • Monthly + One-Time + Hybrid
          </span>
          <h1 style={{ margin: '10px 0 8px', fontSize: 32, lineHeight: 1.2 }}>
            Transparent A-to-Z Plans for Growth, Software, Mobile Apps & AI
          </h1>
          <p style={{ margin: 0, fontSize: 15, color: 'rgba(255,255,255,0.86)', lineHeight: 1.55 }}>
            Choose flexible <strong>Monthly Retainers</strong> for compounding growth or <strong>One-Time Fixed Packages</strong> for websites, SaaS, mobile apps & AI automation. Every plan supports 1-Click Zero-Touch Autopilot provisioning.
          </p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, minWidth: 220 }}>
          <label style={{ fontSize: 12, color: 'rgba(255,255,255,0.8)', fontWeight: 600 }}>
            Display Currency
          </label>
          <select
            className="select"
            value={currency}
            onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
            style={{ color: '#142c4b', fontWeight: 700 }}
          >
            <option value="USD">USD ($)</option>
            <option value="INR">INR (₹)</option>
            <option value="AED">AED (د.إ)</option>
            <option value="GBP">GBP (£)</option>
            <option value="EUR">EUR (€)</option>
          </select>
          <Link href="/services" className="btn btn-outline" style={{ background: '#fff', fontSize: 13 }}>
            Custom Tax & Quote Builder <ArrowRight size={14} />
          </Link>
        </div>
      </section>

      {/* Billing Cycle & Annual Toggle */}
      <section style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 14 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {[
            { id: 'all', label: 'All Plans (A–Z)' },
            { id: 'monthly', label: 'Monthly Retainers' },
            { id: 'one_time', label: 'One-Time Packages' },
            { id: 'hybrid', label: 'Enterprise Hybrid' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`btn ${billingFilter === tab.id ? 'btn-navy' : 'btn-outline'}`}
              onClick={() => setBillingFilter(tab.id as typeof billingFilter)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <label
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '8px 14px',
            borderRadius: 999,
            background: 'var(--color-soft-blue)',
            border: '1px solid var(--color-border)',
            fontSize: 13,
            fontWeight: 600,
            color: 'var(--color-navy)',
            cursor: 'pointer',
          }}
        >
          <input
            type="checkbox"
            checked={annualBilling}
            onChange={(e) => setAnnualBilling(e.target.checked)}
          />
          Annual Commitment (Save 15%–20% on Monthly Plans)
        </label>
      </section>

      {/* Category Filter Pills + Live Discount Coupon Bar */}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`btn ${categoryFilter === cat.id ? 'btn-primary' : 'btn-outline'}`}
              style={{ padding: '6px 12px', fontSize: 12 }}
              onClick={() => setCategoryFilter(cat.id)}
            >
              {cat.label}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <input
            className="input"
            style={{ width: 150, padding: '6px 10px', fontSize: 12.5 }}
            placeholder="Coupon (LAUNCH20)"
            value={couponInput}
            onChange={(e) => setCouponInput(e.target.value)}
          />
          <button type="button" className="btn btn-navy" style={{ padding: '6px 12px', fontSize: 12 }} onClick={() => handleApplyCoupon()}>
            Apply
          </button>
          {['SAVE2', 'SAVE5', 'MONTH10', 'LAUNCH20'].map((c) => (
            <button key={c} type="button" className="badge" style={{ cursor: 'pointer', border: 'none' }} onClick={() => handleApplyCoupon(c)}>
              {c}
            </button>
          ))}
          {couponMsg && <span className="badge badge-success">{couponMsg}</span>}
        </div>
      </div>

      {/* Pricing Cards Grid */}
      <section className="grid-responsive grid-responsive-2 grid-responsive-3">
        {plans.map((plan) => {
          const isMonthly = plan.billingCycle === 'monthly' || plan.billingCycle === 'hybrid';
          const shownPrice = isMonthly && annualBilling ? plan.formattedAnnualMonthlyPrice : plan.formattedPrice;

          const handleApplyCoupon = async (codeToTry?: string) => {
    const code = (codeToTry ?? couponInput).trim().toUpperCase();
    if (!code) return;
    try {
      const res = await apiFetch<{ code: string; discountPercent: number; label: string }>(
        '/coupons/validate',
        { method: 'POST', body: JSON.stringify({ code }) },
        false
      );
      if (res.success && res.data) {
        setCouponInput(res.data.code);
        setAppliedDiscountPct(res.data.discountPercent);
        setCouponMsg(`Applied ${res.data.code}: ${res.data.discountPercent}% OFF!`);
      } else {
        setAppliedDiscountPct(0);
        setCouponMsg(res.error?.message || 'Invalid coupon.');
      }
    } catch {
      setCouponMsg('API unreachable.');
    }
  };

  return (
            <div
              key={plan.id}
              className="card"
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
                border: plan.popular ? '2px solid var(--color-primary)' : '1px solid var(--color-border)',
                position: 'relative',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <span className="badge">{plan.code} • {plan.billingCycle === 'one_time' ? 'One-Time' : plan.billingCycle === 'hybrid' ? 'Hybrid' : 'Monthly'}</span>
                {plan.badge && (
                  <span className={`badge ${plan.popular ? 'badge-success' : 'badge-warning'}`}>
                    {plan.badge}
                  </span>
                )}
              </div>

              <div>
                <h2 style={{ margin: '0 0 4px', fontSize: 18, color: 'var(--color-navy)' }}>{plan.name}</h2>
                <p style={{ margin: 0, fontSize: 13, color: 'var(--color-muted)', lineHeight: 1.45 }}>
                  {plan.tagline}
                </p>
              </div>

              <div style={{ padding: '12px 0', borderTop: '1px solid var(--color-border)', borderBottom: '1px solid var(--color-border)' }}>
                <div className="tabular-nums" style={{ fontSize: 28, fontWeight: 800, color: 'var(--color-navy)' }}>
                  {shownPrice}
                  <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-muted)', marginLeft: 4 }}>
                    {plan.billingCycle === 'one_time' ? 'one-time' : '/ month'}
                  </span>
                </div>
                {appliedDiscountPct > 0 && (
                  <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--color-success)', marginTop: 2 }}>
                    {appliedDiscountPct}% Coupon Applied ({couponInput}) — Instant Savings at Checkout!
                  </div>
                )}
                <div style={{ fontSize: 12, color: 'var(--color-muted)', marginTop: 4 }}>
                  Timeline: <strong>{plan.deliveryTimeline}</strong>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--color-navy)' }}>Included Scope:</div>
                {plan.includedServices.map((s) => (
                  <div key={s} style={{ display: 'flex', alignItems: 'flex-start', gap: 7, fontSize: 12.5, color: 'var(--color-text)' }}>
                    <CheckCircle2 size={14} color="var(--color-success)" style={{ flexShrink: 0, marginTop: 2 }} />
                    <span>{s}</span>
                  </div>
                ))}
              </div>

              <div style={{ background: 'var(--color-canvas)', borderRadius: 10, padding: 10, fontSize: 12 }}>
                <div style={{ fontWeight: 700, color: 'var(--color-primary)', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 5 }}>
                  <Bot size={13} /> Automated Workflows Included:
                </div>
                <div style={{ color: 'var(--color-muted)' }}>{plan.automationIncluded.join(' • ')}</div>
              </div>

              <div style={{ marginTop: 'auto', paddingTop: 8, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ fontSize: 11.5, color: 'var(--color-muted)' }}>
                  SLA: <strong>{plan.supportSla}</strong>
                </div>
                <button
                  type="button"
                  className={`btn ${plan.popular ? 'btn-primary' : 'btn-navy'}`}
                  onClick={() => {
                    setSelectedPlan(plan);
                    setAutopilotResult(null);
                    setErrorMsg(null);
                  }}
                >
                  <Zap size={15} /> Select & Auto-Provision
                </button>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setCheckoutPlan(plan)}
                >
                  <QrCode size={15} /> Pay Now (QR / Gateway)
                </button>
              </div>
            </div>
          );
        })}
      </section>

      {/* Zero-Touch Autopilot Modal */}
      {selectedPlan && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.55)',
            zIndex: 60,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
        >
          <div className="panel" style={{ maxWidth: 640, width: '100%', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div>
                <span className="badge badge-success"><Rocket size={13} /> Zero-Touch End-to-End Autopilot</span>
                <h2 style={{ margin: '6px 0 0', fontSize: 20, color: 'var(--color-navy)' }}>
                  {selectedPlan.code}: {selectedPlan.name}
                </h2>
              </div>
              <button
                type="button"
                className="btn btn-outline"
                style={{ padding: '6px 12px' }}
                onClick={() => setSelectedPlan(null)}
              >
                Close
              </button>
            </div>

            {!autopilotResult ? (
              <form onSubmit={handleRunAutopilot} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <p style={{ margin: 0, fontSize: 13, color: 'var(--color-muted)' }}>
                  Clicking <strong>Run Autopilot</strong> will automatically qualify the lead, generate & accept the proposal, issue & reconcile the invoice, create the project & tasks, and generate all official Letters & Certificates.
                </p>
                <div className="grid-responsive grid-responsive-2">
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>Client Full Name</label>
                    <input className="input" required placeholder="e.g. Ananya Sharma" value={clientName} onChange={(e) => setClientName(e.target.value)} />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>Client Email</label>
                    <input className="input" type="email" required placeholder="ananya@company.com" value={clientEmail} onChange={(e) => setClientEmail(e.target.value)} />
                  </div>
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>Company / Brand Name</label>
                  <input className="input" required placeholder="e.g. NovaTech Global" value={company} onChange={(e) => setCompany(e.target.value)} />
                </div>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                  <input type="checkbox" checked={autoComplete} onChange={(e) => setAutoComplete(e.target.checked)} />
                  Also auto-complete initial milestone & issue Project Completion Certificate
                </label>

                {errorMsg && <div className="badge badge-danger">{errorMsg}</div>}

                <button type="submit" className="btn btn-primary" disabled={runningAutopilot}>
                  <Zap size={16} /> {runningAutopilot ? 'Executing Full Autopilot...' : `Run 1-Click Auto-Pilot (${selectedPlan.formattedPrice})`}
                </button>
              </form>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="badge badge-success" style={{ alignSelf: 'flex-start' }}>
                  Autopilot Completed! Run ID: {autopilotResult.runId}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {autopilotResult.completedSteps.map((step) => (
                    <div key={step} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                      <CheckCircle2 size={15} color="var(--color-success)" />
                      <span>{step}</span>
                    </div>
                  ))}
                </div>
                <div style={{ background: 'var(--color-canvas)', padding: 12, borderRadius: 10 }}>
                  <strong style={{ fontSize: 13, color: 'var(--color-navy)' }}>
                    Auto-Generated Letters & Certificates ({autopilotResult.documentsGenerated.length}):
                  </strong>
                  <ul style={{ margin: '8px 0 0', paddingLeft: 18, fontSize: 12.5 }}>
                    {autopilotResult.documentsGenerated.map((doc) => (
                      <li key={doc.id}>
                        <strong>{doc.documentLabel}</strong> — <span className="mono">{doc.verificationCode}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  <Link href="/documents" className="btn btn-primary">
                    <Award size={15} /> View & Print Certificates
                  </Link>
                  <Link href="/portal" className="btn btn-outline">
                    <CreditCard size={15} /> Open Client Portal
                  </Link>
                  <Link href="/admin" className="btn btn-outline">
                    <ShieldCheck size={15} /> Open Admin OS
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <PaymentCheckoutModal
        isOpen={Boolean(checkoutPlan)}
        onClose={() => setCheckoutPlan(null)}
        title={checkoutPlan ? `${checkoutPlan.code}: ${checkoutPlan.name}` : 'Checkout'}
        planId={checkoutPlan?.id}
        currency={currency}
        discountPercent={appliedDiscountPct}
        couponCode={appliedDiscountPct > 0 ? couponInput : undefined}
      />

      <LaunchShowcaseSlider compact />
    </div>
  );
}
