'use client';

import Link from 'next/link';
import React, { useEffect, useState } from 'react';
import { Award, CheckCircle2, Share2, Sparkles, Users } from 'lucide-react';
import { apiFetch, formatMoney } from '../../lib/api';

interface AffiliatePartner {
  id: string;
  name: string;
  email: string;
  city: string;
  referralCode: string;
  commissionPercent: number;
  referralsCount: number;
  earningsInrMinor: number;
}

export default function AffiliatePartnersPage() {
  const [partners, setPartners] = useState<AffiliatePartner[]>([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [created, setCreated] = useState<AffiliatePartner | null>(null);

  const loadPartners = () => {
    apiFetch<AffiliatePartner[]>('/partners', {}, false)
      .then((res) => {
        if (res.success && res.data) setPartners(res.data);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadPartners();
  }, []);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch<AffiliatePartner>(
      '/partners/register',
      {
        method: 'POST',
        body: JSON.stringify({ name, email, city }),
      },
      false
    );
    if (res.success && res.data) {
      setCreated(res.data);
      setName('');
      setEmail('');
      setCity('');
      loadPartners();
    }
  };

  return (
    <div className="container-page" style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <section
        className="panel"
        style={{
          background: 'linear-gradient(135deg, #142C4B 0%, #356FC1 100%)',
          color: '#fff',
        }}
      >
        <span className="badge" style={{ background: 'rgba(255,255,255,0.16)', color: '#fff' }}>
          <Sparkles size={13} /> Nexora Affiliate & Referral Program
        </span>
        <h1 style={{ margin: '10px 0 6px', fontSize: 30 }}>
          Earn 15%–20% Commission Referring Clients to Nexora Global OS
        </h1>
        <p style={{ margin: 0, fontSize: 14.5, color: 'rgba(255,255,255,0.88)', maxWidth: 740 }}>
          Refer businesses for Websites, Mobile Apps, Social Media Marketing, or AI Automation and earn recurring & one-time payouts with official Partner ID Cards & Certificates.
        </p>
      </section>

      <div className="grid-responsive grid-responsive-2">
        <section className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 style={{ margin: 0, fontSize: 18, color: 'var(--color-navy)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Share2 size={18} color="var(--color-primary)" /> Become an Affiliate Partner
          </h2>
          {created && (
            <div className="card" style={{ background: '#e6f4ea', borderColor: '#0f9d58' }}>
              <strong style={{ color: '#0d652d' }}><CheckCircle2 size={15} style={{ verticalAlign: 'middle' }} /> Partner Account Activated!</strong>
              <div style={{ fontSize: 13, marginTop: 4 }}>
                Your Referral Code: <strong className="mono">{created.referralCode}</strong> ({created.commissionPercent}% Commission)
              </div>
            </div>
          )}
          <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <input className="input" required placeholder="Full Name / Agency Name" value={name} onChange={(e) => setName(e.target.value)} />
            <input className="input" type="email" required placeholder="Partner Email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <input className="input" required placeholder="City & State (e.g. Patna, Bihar)" value={city} onChange={(e) => setCity(e.target.value)} />
            <button type="submit" className="btn btn-primary">Generate My Referral Code</button>
          </form>
        </section>

        <section className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 style={{ margin: 0, fontSize: 18, color: 'var(--color-navy)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Users size={18} color="var(--color-primary)" /> Active Partners & Payouts ({partners.length})
          </h2>
          {partners.map((p) => (
            <div key={p.id} className="card" style={{ padding: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <div>
                <strong style={{ fontSize: 14, color: 'var(--color-navy)' }}>{p.name}</strong>
                <div style={{ fontSize: 12, color: 'var(--color-muted)' }}>{p.city} • Code: <span className="mono">{p.referralCode}</span></div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span className="badge badge-success">{p.commissionPercent}% Comm.</span>
                <div style={{ fontSize: 12, fontWeight: 700, marginTop: 4 }}>{formatMoney(p.earningsInrMinor, 'INR')}</div>
              </div>
            </div>
          ))}
          <Link href="/documents" className="btn btn-outline" style={{ fontSize: 13 }}>
            <Award size={14} /> Generate Partner ID Card & Authorization Letter
          </Link>
        </section>
      </div>
    </div>
  );
}
