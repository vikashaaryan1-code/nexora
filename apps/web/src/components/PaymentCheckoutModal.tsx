'use client';

import Link from 'next/link';
import React, { useEffect, useState } from 'react';
import { CurrencyCode } from '@agency/types';
import { CheckCircle2, CreditCard, QrCode, ShieldCheck, X } from 'lucide-react';
import { apiFetch, formatMoney } from '../lib/api';

interface GatewayInfo {
  id: string;
  name: string;
  description: string;
  supportedCurrencies: CurrencyCode[];
  supportsQr: boolean;
  supportsRecurring: boolean;
  envKeyNames: string[];
  mode: 'live' | 'sandbox';
}

interface PaymentOrder {
  orderId: string;
  gatewayId: string;
  amountMinor: number;
  currency: CurrencyCode;
  status: 'pending' | 'paid' | 'failed';
  qrPayload?: string;
  qrSvgDataUrl?: string;
  checkoutUrl?: string;
  transactionRef?: string;
}

interface PaymentCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  invoiceId?: string;
  planId?: string;
  currency: CurrencyCode;
  discountPercent?: number;
  couponCode?: string;
  onSuccess?: () => void;
}

export function PaymentCheckoutModal({
  isOpen,
  onClose,
  title,
  invoiceId,
  planId,
  currency,
  discountPercent,
  couponCode,
  onSuccess,
}: PaymentCheckoutModalProps) {
  const [gateways, setGateways] = useState<GatewayInfo[]>([]);
  const [selectedGateway, setSelectedGateway] = useState<string>('upi_qr');
  const [order, setOrder] = useState<PaymentOrder | null>(null);
  const [txRef, setTxRef] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [paidOrder, setPaidOrder] = useState<PaymentOrder | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setOrder(null);
    setPaidOrder(null);
    setErrorMsg(null);
    apiFetch<GatewayInfo[]>('/payments/gateways', {}, false)
      .then((res) => {
        if (res.success && res.data) setGateways(res.data);
      })
      .catch(() => {});
  }, [isOpen]);

  if (!isOpen) return null;

  const activeGateway = gateways.find((g) => g.id === selectedGateway);

  const handleCreateCheckout = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await apiFetch<PaymentOrder>('/payments/checkout', {
        method: 'POST',
        body: JSON.stringify({
          gatewayId: selectedGateway,
          invoiceId,
          planId,
          currency,
          discountPercent,
          couponCode,
        }),
      });
      if (res.success && res.data) {
        setOrder(res.data);
      } else {
        setErrorMsg(res.error?.message || 'Could not initialize payment.');
      }
    } catch {
      setErrorMsg('API server is unreachable.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyPayment = async () => {
    if (!order) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await apiFetch<PaymentOrder>('/payments/verify', {
        method: 'POST',
        body: JSON.stringify({
          orderId: order.orderId,
          transactionRef: txRef || undefined,
        }),
      });
      if (res.success && res.data) {
        setPaidOrder(res.data);
        onSuccess?.();
      } else {
        setErrorMsg(res.error?.message || 'Verification failed.');
      }
    } catch {
      setErrorMsg('API server is unreachable.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(15, 23, 42, 0.58)',
        zIndex: 70,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
    >
      <div className="panel" style={{ maxWidth: 620, width: '100%', maxHeight: '92vh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div>
            <span className="badge"><QrCode size={13} /> Multi-Gateway & QR Checkout</span>
            <h2 style={{ margin: '6px 0 0', fontSize: 19, color: 'var(--color-navy)' }}>{title}</h2>
          </div>
          <button type="button" className="btn btn-outline" style={{ padding: '6px 10px' }} onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        {paidOrder ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="card" style={{ background: '#e6f4ea', borderColor: '#0f9d58' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, color: '#0d652d' }}>
                <CheckCircle2 size={18} /> Payment Verified & Reconciled!
              </div>
              <div style={{ fontSize: 13, marginTop: 6, color: '#1e4620' }}>
                Order: <span className="mono">{paidOrder.orderId}</span> • Amount:{' '}
                <strong>{formatMoney(paidOrder.amountMinor, paidOrder.currency)}</strong>
                <br />
                Gateway: <strong>{paidOrder.gatewayId.toUpperCase()}</strong> • Ref:{' '}
                <span className="mono">{paidOrder.transactionRef}</span>
              </div>
            </div>
            <button type="button" className="btn btn-primary" onClick={onClose}>
              Done
            </button>
          </div>
        ) : !order ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ fontSize: 13, color: 'var(--color-muted)' }}>
              Select a payment method. All major gateways are pre-wired and pluggable via <span className="mono">.env</span> keys, plus instant Dynamic QR Code works immediately.
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {gateways.map((gw) => (
                <label
                  key={gw.id}
                  className="card"
                  style={{
                    padding: 12,
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 10,
                    cursor: 'pointer',
                    borderColor: selectedGateway === gw.id ? 'var(--color-primary)' : 'var(--color-border)',
                    background: selectedGateway === gw.id ? 'var(--color-soft-blue)' : '#fff',
                  }}
                >
                  <input
                    type="radio"
                    name="gateway"
                    checked={selectedGateway === gw.id}
                    onChange={() => setSelectedGateway(gw.id)}
                    style={{ marginTop: 4 }}
                  />
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <strong style={{ fontSize: 13.5, color: 'var(--color-navy)' }}>{gw.name}</strong>
                      <span className={`badge ${gw.mode === 'live' ? 'badge-success' : 'badge-warning'}`}>
                        {gw.mode === 'live' ? 'Live' : 'API Ready'}
                      </span>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--color-muted)', marginTop: 2 }}>{gw.description}</div>
                  </div>
                </label>
              ))}
            </div>

            {activeGateway && activeGateway.mode === 'sandbox' && (
              <div style={{ fontSize: 12, color: 'var(--color-muted)', background: 'var(--color-canvas)', padding: 10, borderRadius: 8 }}>
                <ShieldCheck size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                Future Live Integration: Set <span className="mono">{activeGateway.envKeyNames.join(', ')}</span> in <span className="mono">services/api/.env</span>.
              </div>
            )}

            {errorMsg && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-start' }}>
                <div className="badge badge-danger">{errorMsg}</div>
                {errorMsg.toLowerCase().includes('sign in') || errorMsg.toLowerCase().includes('authentication') ? (
                  <Link href="/login" className="btn btn-navy" style={{ fontSize: 12 }}>
                    Sign In to Complete Payment
                  </Link>
                ) : null}
              </div>
            )}

            <button type="button" className="btn btn-primary" disabled={loading} onClick={handleCreateCheckout}>
              <CreditCard size={16} /> {loading ? 'Generating Checkout & QR...' : 'Generate Payment & QR Code'}
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'center', textAlign: 'center' }}>
            <div className="badge badge-success">
              Order {order.orderId} • {formatMoney(order.amountMinor, order.currency)}
            </div>

            {order.qrSvgDataUrl && (
              <div
                style={{
                  padding: 14,
                  background: '#ffffff',
                  border: '2px solid var(--color-navy)',
                  borderRadius: 14,
                  display: 'inline-block',
                }}
              >
                <img
                  src={order.qrSvgDataUrl}
                  alt="Dynamic Payment QR Code"
                  style={{ width: 200, height: 200, display: 'block' }}
                />
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--color-navy)', marginTop: 6 }}>
                  Scan with GPay / PhonePe / Paytm / Any UPI App
                </div>
              </div>
            )}

            {order.qrPayload && (
              <div className="mono" style={{ fontSize: 11, color: 'var(--color-muted)', wordBreak: 'break-all', maxWidth: '100%' }}>
                {order.qrPayload}
              </div>
            )}

            <div style={{ width: '100%', textAlign: 'left' }}>
              <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                UTR / Transaction Reference (Optional in Demo)
              </label>
              <input
                className="input"
                placeholder="e.g. UTR429103849201"
                value={txRef}
                onChange={(e) => setTxRef(e.target.value)}
              />
            </div>

            {errorMsg && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-start' }}>
                <div className="badge badge-danger">{errorMsg}</div>
                {errorMsg.toLowerCase().includes('sign in') || errorMsg.toLowerCase().includes('authentication') ? (
                  <Link href="/login" className="btn btn-navy" style={{ fontSize: 12 }}>
                    Sign In to Complete Payment
                  </Link>
                ) : null}
              </div>
            )}

            <button type="button" className="btn btn-primary" style={{ width: '100%' }} disabled={loading} onClick={handleVerifyPayment}>
              <CheckCircle2 size={16} /> {loading ? 'Verifying...' : 'Confirm & Verify Payment'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
