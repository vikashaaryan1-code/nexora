'use client';

import Link from 'next/link';
import React, { useEffect, useState } from 'react';
import { ArrowRight, Briefcase, ShieldCheck, Sparkles, UserCheck } from 'lucide-react';
import { apiFetch } from '../lib/api';

interface LeadershipRole {
  id: string;
  title: string;
  department: string;
  occupantName: string | null;
  status: 'confirmed' | 'vacant';
  focusArea: string;
}

export function LeadershipDirectoryView() {
  const [roles, setRoles] = useState<LeadershipRole[]>([]);

  useEffect(() => {
    apiFetch<{ roles: LeadershipRole[] }>('/leadership/founder', {}, false)
      .then((res) => {
        if (res.success && res.data?.roles) setRoles(res.data.roles);
      })
      .catch(() => {});
  }, []);

  const confirmed = roles.filter((r) => r.status === 'confirmed');
  const openRoles = roles.filter((r) => r.status === 'vacant');

  return (
    <div className="container-page" style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <nav aria-label="Breadcrumb" style={{ fontSize: 13, color: 'var(--color-muted)', display: 'flex', gap: 8, alignItems: 'center' }}>
        <Link href="/" style={{ color: 'var(--color-navy)', textDecoration: 'none', fontWeight: 600 }}>Home</Link>
        <span>/</span>
        <Link href="/about" style={{ color: 'var(--color-navy)', textDecoration: 'none', fontWeight: 600 }}>About Nexora</Link>
        <span>/</span>
        <span style={{ color: '#9A7B3E', fontWeight: 700 }}>Corporate Leadership</span>
      </nav>

      <section
        className="panel"
        style={{
          background: 'linear-gradient(135deg, #071B34 0%, #142C4B 100%)',
          color: '#FFFFFF',
        }}
      >
        <span className="badge" style={{ background: 'rgba(201,168,106,0.2)', color: '#F3DFB4', border: '1px solid rgba(201,168,106,0.4)' }}>
          <Sparkles size={13} /> CORPORATE LEADERSHIP &amp; ORGANIZATION
        </span>
        <h1 style={{ margin: '10px 0 6px', fontSize: 30 }}>
          Nexora Global OS — Executive Governance Structure
        </h1>
        <p style={{ margin: 0, fontSize: 14.5, color: 'rgba(255,255,255,0.86)', maxWidth: 760, lineHeight: 1.6 }}>
          Led by Founder, Director &amp; CEO <strong>Vikash Kumar</strong>. All executive appointments are published transparently—vacant leadership seats remain open until formally appointed.
        </p>
      </section>

      {/* Confirmed Executive Leadership */}
      <section>
        <h2 style={{ margin: '0 0 12px', fontSize: 19, color: '#071B34', display: 'flex', alignItems: 'center', gap: 8 }}>
          <UserCheck size={19} color="#1267E8" /> Confirmed Executive Leadership
        </h2>
        <div className="grid-responsive grid-responsive-2">
          {(confirmed.length > 0
            ? confirmed
            : [
                {
                  id: 'role-ceo',
                  title: 'Founder & Chief Executive Officer (CEO)',
                  department: 'Executive Leadership',
                  occupantName: 'Vikash Kumar',
                  status: 'confirmed' as const,
                  focusArea: 'Overall Corporate Vision, Strategy, AI Transformation & Global Growth',
                },
              ]
          ).map((r) => (
            <div key={r.id} className="panel" style={{ border: '1px solid #DFCFA8', display: 'flex', gap: 18, alignItems: 'center', flexWrap: 'wrap' }}>
              <img
                src="/images/founder-vikash-kumar.jpg"
                alt={r.occupantName || r.title}
                style={{ width: 96, height: 96, borderRadius: 16, objectFit: 'cover', objectPosition: 'top center', border: '2px solid #C9A86A' }}
              />
              <div style={{ flex: '1 1 220px', display: 'flex', flexDirection: 'column', gap: 4 }}>
                <span className="badge badge-success" style={{ width: 'fit-content' }}>Confirmed Executive</span>
                <strong style={{ fontSize: 20, color: '#071B34' }}>{r.occupantName}</strong>
                <div style={{ fontSize: 13.5, fontWeight: 700, color: '#9A7B3E' }}>{r.title}</div>
                <div style={{ fontSize: 12.5, color: 'var(--color-muted)' }}>{r.focusArea}</div>
                <Link href="/founder" className="btn btn-outline" style={{ width: 'fit-content', padding: '5px 12px', fontSize: 12, marginTop: 4 }}>
                  Read Founder Profile <ArrowRight size={13} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Open / Vacant Leadership Seats */}
      <section>
        <h2 style={{ margin: '0 0 12px', fontSize: 19, color: '#071B34', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Briefcase size={19} color="#1267E8" /> Executive &amp; Department Seats ({openRoles.length} Open for Appointment)
        </h2>
        <div className="grid-responsive grid-responsive-2 grid-responsive-3">
          {openRoles.map((r) => (
            <div key={r.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                <span className="badge">{r.department}</span>
                <span className="badge badge-warning">Position Open</span>
              </div>
              <h3 style={{ margin: 0, fontSize: 16, color: '#071B34' }}>{r.title}</h3>
              <p style={{ margin: 0, fontSize: 13, color: 'var(--color-muted)', lineHeight: 1.5 }}>{r.focusArea}</p>
              <div style={{ marginTop: 'auto', paddingTop: 6, fontSize: 12, color: '#9A7B3E', fontWeight: 600 }}>
                <ShieldCheck size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} /> Appointment Pending Official Review
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
