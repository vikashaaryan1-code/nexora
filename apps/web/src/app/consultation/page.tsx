'use client';

import React, { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, Clock, Globe } from 'lucide-react';
import { apiFetch } from '../../lib/api';
import { Lead } from '@agency/types';

export default function ConsultationPage() {
  const [timezone, setTimezone] = useState('UTC');
  const [slot, setSlot] = useState('10:00 AM');
  const [date, setDate] = useState('2027-01-05');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [focus, setFocus] = useState('Full-Stack Agency OS + AI Workforce');
  const [booked, setBooked] = useState<Lead | null>(null);

  useEffect(() => {
    setTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC');
  }, []);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch<Lead>(
      '/public/leads',
      {
        method: 'POST',
        body: JSON.stringify({
          source: 'website',
          name,
          email,
          company,
          country: 'US',
          timezone,
          serviceInterest: `Consultation (${date} ${slot} ${timezone}): ${focus}`,
          budgetCurrency: 'USD',
          estimatedBudgetMinor: 1000000,
          consentMarketing: true,
        }),
      },
      false
    );
    if (res.success && res.data) {
      setBooked(res.data);
    }
  };

  return (
    <div className="container-page" style={{ maxWidth: 720 }}>
      <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div>
          <span className="badge"><Calendar size={13} /> PUB-08 Timezone-Aware Booking</span>
          <h1 style={{ margin: '8px 0 6px', fontSize: 26, color: 'var(--color-navy)' }}>
            Book an Executive Strategy Briefing
          </h1>
          <p style={{ margin: 0, fontSize: 14, color: 'var(--color-muted)' }}>
            Detected Timezone: <strong className="mono">{timezone}</strong>
          </p>
        </div>

        {booked ? (
          <div style={{ background: '#e6f4ea', border: '1px solid #b7dfc1', borderRadius: 12, padding: 18 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, color: '#0d652d' }}>
              <CheckCircle2 size={18} /> Briefing Confirmed & Synced to CRM
            </div>
            <p style={{ margin: '8px 0 0', fontSize: 13, color: '#1e4620' }}>
              Scheduled for {date} at {slot} ({timezone}). Lead ID: <span className="mono">{booked.id}</span>
            </p>
          </div>
        ) : (
          <form onSubmit={handleBook} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="grid-responsive grid-responsive-2">
              <input className="input" placeholder="Full Name" required value={name} onChange={(e) => setName(e.target.value)} />
              <input className="input" type="email" placeholder="Work Email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <input className="input" placeholder="Company / Brand Name" required value={company} onChange={(e) => setCompany(e.target.value)} />
            <div className="grid-responsive grid-responsive-2">
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                  <Calendar size={12} style={{ verticalAlign: 'middle' }} /> Preferred Date
                </label>
                <input className="input" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                  <Clock size={12} style={{ verticalAlign: 'middle' }} /> Time Slot ({timezone})
                </label>
                <select className="select" value={slot} onChange={(e) => setSlot(e.target.value)}>
                  <option value="09:00 AM">09:00 AM</option>
                  <option value="10:00 AM">10:00 AM</option>
                  <option value="02:00 PM">02:00 PM</option>
                  <option value="04:30 PM">04:30 PM</option>
                </select>
              </div>
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                <Globe size={12} style={{ verticalAlign: 'middle' }} /> Primary Initiative
              </label>
              <select className="select" value={focus} onChange={(e) => setFocus(e.target.value)}>
                <option value="Full-Stack Agency OS + AI Workforce">Full-Stack Agency OS + AI Workforce</option>
                <option value="Global Performance Ads & SEO">Global Performance Ads & SEO</option>
                <option value="Custom SaaS / Next.js / Mobile App">Custom SaaS / Next.js / Mobile App</option>
              </select>
            </div>
            <button type="submit" className="btn btn-primary">
              Confirm Strategy Briefing
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
