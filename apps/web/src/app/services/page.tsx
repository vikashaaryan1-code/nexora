'use client';

import React, { useEffect, useState } from 'react';
import { CurrencyCode, QuoteCalculationResult, ServiceCatalogItem } from '@agency/types';
import { Calculator, Check } from 'lucide-react';
import { LaunchShowcaseSlider } from '../../components/LaunchShowcaseSlider';
import { apiFetch, formatMoney, getStoredCurrency } from '../../lib/api';

const ADDONS = [
  { id: 'multilingual', label: 'Multilingual Localization (+$800 base)' },
  { id: 'priority_sla', label: '24/7 Priority SLA (+$600 base)' },
  { id: 'dedicated_ai_agent', label: 'Dedicated Custom AI Agent (+$1,200 base)' },
  { id: 'security_hardening', label: 'Security & Compliance Hardening (+$950 base)' },
];

export default function ServicesAndQuotePage() {
  const [services, setServices] = useState<ServiceCatalogItem[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [selectedServiceId, setSelectedServiceId] = useState<string>('srv-marketing');
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [region, setRegion] = useState<'US' | 'EU' | 'UK' | 'UAE' | 'IN'>('US');
  const [complexity, setComplexity] = useState<'standard' | 'growth' | 'enterprise'>('growth');
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>([]);
  const [discountPercent, setDiscountPercent] = useState<number>(0);
  const [quote, setQuote] = useState<QuoteCalculationResult | null>(null);

  useEffect(() => {
    setCurrency(getStoredCurrency());
    apiFetch<ServiceCatalogItem[]>('/services', {}, false).then((res) => {
      if (res.success && res.data) {
        setServices(res.data);
        if (res.data[0]) setSelectedServiceId(res.data[0].id);
      }
    });
  }, []);

  useEffect(() => {
    if (!selectedServiceId) return;
    apiFetch<QuoteCalculationResult>(
      '/services/quote',
      {
        method: 'POST',
        body: JSON.stringify({
          serviceId: selectedServiceId,
          currency,
          complexity,
          region,
          addOns: selectedAddOns,
          discountPercent,
        }),
      },
      false
    )
      .then((res) => {
        if (res.success && res.data) setQuote(res.data);
      })
      .catch(() => {});
  }, [selectedServiceId, currency, complexity, region, selectedAddOns, discountPercent]);

  const toggleAddOn = (id: string) => {
    setSelectedAddOns((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const filtered =
    categoryFilter === 'all'
      ? services
      : services.filter((s) => s.category === categoryFilter);

  return (
    <div className="container-page" style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <div>
        <h1 style={{ margin: '0 0 6px', fontSize: 28, color: 'var(--color-navy)' }}>
          Service Catalog & International Quotation Engine
        </h1>
        <p style={{ margin: 0, fontSize: 14, color: 'var(--color-muted)' }}>
          M02: 12 service categories with regional tax rules (US, UK VAT, EU VAT, UAE VAT, India GST) and minor-unit currency precision.
        </p>
      </div>

      {/* Interactive Quote Calculator */}
      <section className="panel" style={{ display: 'grid', gap: 24 }} >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Calculator size={20} color="var(--color-primary)" />
          <h2 style={{ margin: 0, fontSize: 18, color: 'var(--color-navy)' }}>
            Live International Quote Builder
          </h2>
        </div>

        <div className="grid-responsive grid-responsive-2">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                Service Package
              </label>
              <select
                className="select"
                value={selectedServiceId}
                onChange={(e) => setSelectedServiceId(e.target.value)}
              >
                {services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.categoryLabel} — {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid-responsive grid-responsive-3">
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                  Quote Currency
                </label>
                <select
                  className="select"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                >
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                  <option value="GBP">GBP</option>
                  <option value="AED">AED</option>
                  <option value="INR">INR</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                  Tax Region
                </label>
                <select
                  className="select"
                  value={region}
                  onChange={(e) => setRegion(e.target.value as typeof region)}
                >
                  <option value="US">US (0%)</option>
                  <option value="UK">UK (20% VAT)</option>
                  <option value="EU">EU (19% VAT)</option>
                  <option value="UAE">UAE (5% VAT)</option>
                  <option value="IN">India (18% GST)</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                  Complexity
                </label>
                <select
                  className="select"
                  value={complexity}
                  onChange={(e) => setComplexity(e.target.value as typeof complexity)}
                >
                  <option value="standard">Standard</option>
                  <option value="growth">Growth (+35%)</option>
                  <option value="enterprise">Enterprise (+75%)</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span style={{ fontSize: 12, fontWeight: 600 }}>Optional Add-ons</span>
              {ADDONS.map((addon) => (
                <label
                  key={addon.id}
                  style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}
                >
                  <input
                    type="checkbox"
                    checked={selectedAddOns.includes(addon.id)}
                    onChange={() => toggleAddOn(addon.id)}
                  />
                  {addon.label}
                </label>
              ))}
            </div>
          </div>

          {/* Quote Breakdown */}
          <div
            style={{
              background: 'var(--color-canvas)',
              border: '1px solid var(--color-border)',
              borderRadius: 16,
              padding: 20,
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--color-primary)', textTransform: 'uppercase' }}>
              Versioned Commercial Estimate
            </div>
            {quote ? (
              <>
                <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--color-navy)' }}>
                  {quote.serviceName}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                  <span>Base Price</span>
                  <span className="tabular-nums">{formatMoney(quote.baseAmountMinor, quote.currency)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                  <span>Complexity Adjustment</span>
                  <span className="tabular-nums">{formatMoney(quote.complexityAdjustmentMinor, quote.currency)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                  <span>Regional Adjustment</span>
                  <span className="tabular-nums">{formatMoney(quote.regionalAdjustmentMinor, quote.currency)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                  <span>Add-ons</span>
                  <span className="tabular-nums">{formatMoney(quote.addOnsMinor, quote.currency)}</span>
                </div>
                {quote.discountMinor > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--color-success)', fontWeight: 700 }}>
                    <span>Promo Discount ({discountPercent}%)</span>
                    <span className="tabular-nums">-{formatMoney(quote.discountMinor, quote.currency)}</span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                  <span>Tax ({quote.taxRatePercent}%)</span>
                  <span className="tabular-nums">{formatMoney(quote.taxMinor, quote.currency)}</span>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
                  {[0, 2, 5, 10, 20].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      className={`badge ${discountPercent === pct ? 'badge-success' : ''}`}
                      style={{ cursor: 'pointer', border: 'none' }}
                      onClick={() => setDiscountPercent(pct)}
                    >
                      {pct === 0 ? 'No Coupon' : `${pct}% OFF`}
                    </button>
                  ))}
                </div>
                <hr style={{ border: 'none', borderTop: '1px solid var(--color-border)', margin: '6px 0' }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 20, fontWeight: 800, color: 'var(--color-navy)' }}>
                  <span>Total Quote</span>
                  <span className="tabular-nums">{quote.formattedTotal}</span>
                </div>
                <div style={{ fontSize: 12, color: 'var(--color-muted)' }}>
                  FX Rate: 1 USD = {quote.exchangeRateToUsd} {quote.currency} • Valid 14 days
                </div>
              </>
            ) : (
              <div style={{ fontSize: 13, color: 'var(--color-muted)' }}>
                Start the API server (`@agency/api`) to compute live multi-currency quotes.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Filterable Catalog */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button
            type="button"
            className={`btn ${categoryFilter === 'all' ? 'btn-navy' : 'btn-outline'}`}
            style={{ padding: '6px 12px', fontSize: 12 }}
            onClick={() => setCategoryFilter('all')}
          >
            All (12)
          </button>
          {services.map((s) => (
            <button
              key={s.category}
              type="button"
              className={`btn ${categoryFilter === s.category ? 'btn-navy' : 'btn-outline'}`}
              style={{ padding: '6px 12px', fontSize: 12 }}
              onClick={() => setCategoryFilter(s.category)}
            >
              {s.categoryLabel}
            </button>
          ))}
        </div>

        <div className="grid-responsive grid-responsive-2 grid-responsive-3">
          {filtered.map((s) => (
            <div key={s.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="badge">{s.categoryLabel}</span>
                <span className="tabular-nums" style={{ fontWeight: 700, fontSize: 14, color: 'var(--color-navy)' }}>
                  From {formatMoney(s.basePriceMinor, s.currency)}
                </span>
              </div>
              <h3 style={{ margin: 0, fontSize: 16, color: 'var(--color-navy)' }}>{s.name}</h3>
              <p style={{ margin: 0, fontSize: 13, color: 'var(--color-muted)' }}>{s.description}</p>
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12, color: 'var(--color-text)', display: 'flex', flexDirection: 'column', gap: 4 }}>
                {s.deliveryScope.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <button
                type="button"
                className="btn btn-outline"
                style={{ marginTop: 'auto', fontSize: 12 }}
                onClick={() => setSelectedServiceId(s.id)}
              >
                <Check size={14} /> Select in Quote Builder
              </button>
            </div>
          ))}
        </div>
      </section>

      <LaunchShowcaseSlider compact />
    </div>
  );
}
