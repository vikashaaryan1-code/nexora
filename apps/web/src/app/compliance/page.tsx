'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, ExternalLink, FileCheck2, ShieldCheck } from 'lucide-react';
import { apiFetch } from '../../lib/api';

interface ComplianceData {
  baselineDate: string;
  legalSources: Array<{ id: string; title: string; url: string; jurisdiction: string; effectiveDate: string }>;
  obligations: Array<{ id: string; framework: string; jurisdiction: string; requirement: string; dueDate: string; owner: string; status: string; acknowledgedCount: number }>;
  stateProfiles: Array<{ state: string; gstCode: string; status: string }>;
}

export default function ComplianceRegisterPage() {
  const [data, setData] = useState<ComplianceData | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const load = () => {
    apiFetch<ComplianceData>('/prd/compliance', {}, false)
      .then((res) => {
        if (res.success && res.data) setData(res.data);
      })
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const handleAcknowledge = async (id: string) => {
    const res = await apiFetch(`/prd/compliance/${id}/acknowledge`, { method: 'POST' });
    if (res.success) {
      setMsg(`Policy acknowledgement recorded for ${id}.`);
      load();
    } else {
      setMsg(res.error?.message || 'Sign in as staff/admin to acknowledge.');
    }
  };

  return (
    <div className="container-page" style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
        <div>
          <span className="badge badge-success"><ShieldCheck size={13} /> Master PRD Section 6 &amp; 22 • Baseline {data?.baselineDate || '2026-12-31'}</span>
          <h1 style={{ margin: '8px 0 4px', fontSize: 28, color: 'var(--color-navy)' }}>
            Compliance Register &amp; India / Global Legal-Source Library
          </h1>
          <p style={{ margin: 0, fontSize: 14, color: 'var(--color-muted)' }}>
            Four Labour Codes (effective 21 Nov 2025, Central Rules 8 May 2026), POSH Act 2013, DPDP Rules 2025, CBIC GST &amp; State/UT profiles.
          </p>
        </div>
        {msg && <span className="badge badge-success">{msg}</span>}
      </div>

      {/* State/UT Profiles */}
      {data && (
        <section className="grid-responsive grid-responsive-2 grid-responsive-4">
          {data.stateProfiles.map((sp) => (
            <div key={sp.state} className="card" style={{ padding: 14 }}>
              <span className="badge mono">GST State Code: {sp.gstCode}</span>
              <h3 style={{ margin: '8px 0 4px', fontSize: 15, color: 'var(--color-navy)' }}>{sp.state}</h3>
              <div style={{ fontSize: 12, color: 'var(--color-success)', fontWeight: 600 }}>{sp.status}</div>
            </div>
          ))}
        </section>
      )}

      {/* Obligations Table */}
      {data && (
        <section className="card table-scroll">
          <h2 style={{ margin: '0 0 12px', fontSize: 18, color: 'var(--color-navy)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <FileCheck2 size={18} color="var(--color-primary)" /> Active Statutory Obligations &amp; Policy Acknowledgements
          </h2>
          <table className="data-table">
            <thead>
              <tr>
                <th>Framework</th>
                <th>Jurisdiction</th>
                <th>Due Date</th>
                <th>Acknowledged</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {data.obligations.map((o) => (
                <tr key={o.id}>
                  <td>
                    <strong style={{ color: 'var(--color-navy)' }}>{o.framework}</strong>
                    <div style={{ fontSize: 12, color: 'var(--color-muted)', whiteSpace: 'normal', maxWidth: 340 }}>{o.requirement}</div>
                  </td>
                  <td>{o.jurisdiction}</td>
                  <td className="mono">{o.dueDate}</td>
                  <td>{o.acknowledgedCount} staff</td>
                  <td><span className={`badge ${o.status === 'compliant' ? 'badge-success' : 'badge-warning'}`}>{o.status}</span></td>
                  <td>
                    <button type="button" className="btn btn-outline" style={{ padding: '5px 10px', fontSize: 12 }} onClick={() => handleAcknowledge(o.id)}>
                      <CheckCircle2 size={13} /> Acknowledge
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {/* Legal-Source Register S1-S10 */}
      {data && (
        <section className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 style={{ margin: 0, fontSize: 18, color: 'var(--color-navy)' }}>
            Official Legal-Source Register (S1–S10 • India Baseline)
          </h2>
          <div className="grid-responsive grid-responsive-2">
            {data.legalSources.map((src) => (
              <a
                key={src.id}
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="card"
                style={{ padding: 14, textDecoration: 'none', color: 'inherit', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}
              >
                <div>
                  <span className="badge mono">{src.id} • {src.effectiveDate}</span>
                  <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--color-navy)', marginTop: 6 }}>{src.title}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--color-muted)', marginTop: 2 }}>{src.jurisdiction}</div>
                </div>
                <ExternalLink size={16} color="var(--color-primary)" style={{ flexShrink: 0 }} />
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
