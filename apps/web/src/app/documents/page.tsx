'use client';

import Link from 'next/link';
import React, { useEffect, useState } from 'react';
import { CurrencyCode, DocumentType, GeneratedDocument } from '@agency/types';
import {
  Award,
  CheckCircle2,
  Download,
  FileCheck2,
  FileText,
  Lock,
  Printer,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { apiFetch, getStoredToken } from '../../lib/api';

interface DocumentTypeMeta {
  type: DocumentType;
  label: string;
  category: string;
  description: string;
}

interface VerificationResult {
  verified: boolean;
  verificationCode: string;
  documentLabel: string;
  title: string;
  recipientName: string;
  recipientRoleOrCompany: string;
  issueDate: string;
  signatoryName: string;
  status: string;
}

export default function DocumentsAndCertificatesPage() {
  const [docTypes, setDocTypes] = useState<DocumentTypeMeta[]>([]);
  const [documents, setDocuments] = useState<GeneratedDocument[]>([]);
  const [previewDoc, setPreviewDoc] = useState<GeneratedDocument | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Generator form
  const [documentType, setDocumentType] = useState<DocumentType>('project_completion_certificate');
  const [recipientName, setRecipientName] = useState('');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [recipientRoleOrCompany, setRecipientRoleOrCompany] = useState('');
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [amountMajor, setAmountMajor] = useState('2999');

  // Public verification
  const [verifyCode, setVerifyCode] = useState('');
  const [verifyResult, setVerifyResult] = useState<VerificationResult | null>(null);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [isSignedIn, setIsSignedIn] = useState(false);

  const loadAll = async () => {
    try {
      const hasToken = Boolean(getStoredToken());
      setIsSignedIn(hasToken);
      const typesRes = await apiFetch<DocumentTypeMeta[]>('/documents/types', {}, false);
      if (typesRes.success && typesRes.data) setDocTypes(typesRes.data);
      if (hasToken) {
        const docsRes = await apiFetch<GeneratedDocument[]>('/documents');
        if (docsRes.success && docsRes.data) {
          setDocuments(docsRes.data);
          if (!previewDoc && docsRes.data[0]) setPreviewDoc(docsRes.data[0]);
        }
      }
    } catch {
      // ignore if API offline
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleGenerateSingle = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch<GeneratedDocument>('/documents/generate', {
      method: 'POST',
      body: JSON.stringify({
        documentType,
        recipientName,
        recipientEmail,
        recipientRoleOrCompany,
        currency,
        amountMinor: Math.round(Number(amountMajor || 0) * 100),
      }),
    });
    if (res.success && res.data) {
      setFeedback(`Generated ${res.data.documentLabel} (${res.data.verificationCode})`);
      setPreviewDoc(res.data);
      loadAll();
    }
  };

  const handleGenerateBulkPack = async (packType: 'client_onboarding_pack' | 'hr_employee_pack' | 'project_handover_pack') => {
    const name = recipientName.trim() || 'NovaTech Global';
    const email = recipientEmail.trim() || 'ops@novatech.global';
    const roleOrCo = recipientRoleOrCompany.trim() || 'Enterprise Growth & Mobile Suite';

    const res = await apiFetch<GeneratedDocument[]>('/documents/bulk-pack', {
      method: 'POST',
      body: JSON.stringify({
        packType,
        recipientName: name,
        recipientEmail: email,
        recipientRoleOrCompany: roleOrCo,
        currency,
        amountMinor: Math.round(Number(amountMajor || 0) * 100),
      }),
    });
    if (res.success && res.data) {
      setFeedback(`Auto-issued ${res.data.length} official documents in ${packType}!`);
      if (res.data[0]) setPreviewDoc(res.data[0]);
      loadAll();
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setVerifyResult(null);
    setVerifyError(null);
    if (!verifyCode.trim()) return;
    const res = await apiFetch<VerificationResult>(`/documents/verify/${encodeURIComponent(verifyCode.trim())}`, {}, false);
    if (res.success && res.data) {
      setVerifyResult(res.data);
    } else {
      setVerifyError(res.error?.message || 'Verification failed.');
    }
  };

  const handleDownloadHtml = (doc: GeneratedDocument) => {
    const blob = new Blob([doc.htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${doc.verificationCode}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = (doc: GeneratedDocument) => {
    const win = window.open('', '_blank', 'width=900,height=750');
    if (!win) return;
    win.document.write(doc.htmlContent);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 250);
  };

  return (
    <div className="container-page" style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
        <div>
          <span className="badge"><Award size={13} /> Automated Letter & Certificate Studio</span>
          <h1 style={{ margin: '8px 0 6px', fontSize: 28, color: 'var(--color-navy)' }}>
            Official Letters, Contracts & Verifiable Certificates
          </h1>
          <p style={{ margin: 0, fontSize: 14, color: 'var(--color-muted)' }}>
            Auto-generate Offer Letters, Appointment/Experience Letters, Internship & Project Completion Certificates, MSA/NDAs & SLA Certificates with cryptographic verification IDs.
          </p>
        </div>
        {feedback && <span className="badge badge-success">{feedback}</span>}
      </div>

      {/* Public Certificate Verification Bar */}
      <section className="card" style={{ background: 'var(--color-soft-blue)', borderColor: 'var(--color-primary)', display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ fontSize: 13, color: 'var(--color-navy)' }}>
          <strong>Global &amp; Bharat/Bihar Statutory Standards Active:</strong> CGST 9% + Bihar SGST 9% (18% GST) • LUT Export 0% • TDS Sec 192/194J • EPFO 12% • POSH • DPDP 2025 • EU/UK GDPR • CCPA • ISO/IEC 27001:2022 • CERT-In 6h.
        </div>
      </section>

      <section className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <ShieldCheck size={18} color="var(--color-primary)" />
          <h2 style={{ margin: 0, fontSize: 16, color: 'var(--color-navy)' }}>
            Public Credential & Letter Verification
          </h2>
        </div>
        <form onSubmit={handleVerify} style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <input
            className="input"
            style={{ flex: '1 1 280px' }}
            placeholder="Enter Verification Code (e.g. AGY-PCC-2026-...)"
            value={verifyCode}
            onChange={(e) => setVerifyCode(e.target.value)}
          />
          <button type="submit" className="btn btn-navy">
            <Search size={15} /> Verify Authenticity
          </button>
        </form>
        {verifyResult && (
          <div className="card" style={{ background: '#e6f4ea', borderColor: '#0f9d58', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12 }}>
            <div>
              <strong style={{ color: '#0d652d' }}>VERIFIED OFFICIAL DOCUMENT • {verifyResult.verificationCode}</strong>
              <div style={{ fontSize: 13, marginTop: 4 }}>
                {verifyResult.documentLabel} — Issued to <strong>{verifyResult.recipientName}</strong> ({verifyResult.recipientRoleOrCompany}) on {verifyResult.issueDate}
              </div>
            </div>
            <span className="badge badge-success"><CheckCircle2 size={14} /> Authentic</span>
          </div>
        )}
        {verifyError && <div className="badge badge-danger">{verifyError}</div>}
      </section>

      {/* Generator + 1-Click Bulk Packs */}
      {!isSignedIn && (
        <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, background: 'var(--color-soft-blue)', borderColor: 'var(--color-primary)' }}>
          <div style={{ fontSize: 13.5, color: 'var(--color-navy)' }}>
            <Lock size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
            <strong>Sign in</strong> with your Personal ID & Password to generate or view your private Letters & Certificates. Public verification above works for everyone.
          </div>
          <Link href="/login" className="btn btn-primary" style={{ fontSize: 13 }}>
            Sign In to Generate
          </Link>
        </div>
      )}
      <div className="grid-responsive grid-responsive-2">
        <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 style={{ margin: 0, fontSize: 18, color: 'var(--color-navy)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Sparkles size={18} color="var(--color-primary)" /> Generate Any Letter or Certificate
          </h2>
          <form onSubmit={handleGenerateSingle} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>Document / Certificate Type</label>
              <select className="select" value={documentType} onChange={(e) => setDocumentType(e.target.value as DocumentType)}>
                {docTypes.map((dt) => (
                  <option key={dt.type} value={dt.type}>
                    [{dt.category}] {dt.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid-responsive grid-responsive-2">
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>Recipient Name</label>
                <input className="input" required placeholder="e.g. Aarav / Aurora Lux" value={recipientName} onChange={(e) => setRecipientName(e.target.value)} />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>Recipient Email</label>
                <input className="input" type="email" required placeholder="name@company.com" value={recipientEmail} onChange={(e) => setRecipientEmail(e.target.value)} />
              </div>
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>Role / Project / Company</label>
              <input className="input" required placeholder="e.g. Senior React Native Developer or SaaS MVP Build" value={recipientRoleOrCompany} onChange={(e) => setRecipientRoleOrCompany(e.target.value)} />
            </div>
            <div className="grid-responsive grid-responsive-2">
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>Currency</label>
                <select className="select" value={currency} onChange={(e) => setCurrency(e.target.value as CurrencyCode)}>
                  <option value="USD">USD</option>
                  <option value="INR">INR</option>
                  <option value="AED">AED</option>
                  <option value="GBP">GBP</option>
                  <option value="EUR">EUR</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>Contract / CTC Value</label>
                <input className="input" type="number" value={amountMajor} onChange={(e) => setAmountMajor(e.target.value)} />
              </div>
            </div>
            <button type="submit" className="btn btn-primary">
              <FileCheck2 size={16} /> Generate & Sign Automatically
            </button>
          </form>

          <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: 12 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--color-navy)', marginBottom: 8 }}>
              1-Click Automated Document Packs:
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <button type="button" className="btn btn-outline" style={{ fontSize: 12 }} onClick={() => handleGenerateBulkPack('client_onboarding_pack')}>
                Client Onboarding Pack (4 Docs)
              </button>
              <button type="button" className="btn btn-outline" style={{ fontSize: 12 }} onClick={() => handleGenerateBulkPack('hr_employee_pack')}>
                HR Offer + Appointment Pack
              </button>
              <button type="button" className="btn btn-outline" style={{ fontSize: 12 }} onClick={() => handleGenerateBulkPack('project_handover_pack')}>
                Project Handover Certificates (3)
              </button>
            </div>
          </div>
        </section>

        {/* Live Branded Document Preview */}
        <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <h2 style={{ margin: 0, fontSize: 18, color: 'var(--color-navy)', display: 'flex', alignItems: 'center', gap: 8 }}>
              <FileText size={18} color="var(--color-primary)" /> Live Print / PDF Preview
            </h2>
            {previewDoc && (
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="btn btn-outline" style={{ padding: '6px 12px', fontSize: 12 }} onClick={() => handlePrint(previewDoc)}>
                  <Printer size={14} /> Print / PDF
                </button>
                <button type="button" className="btn btn-primary" style={{ padding: '6px 12px', fontSize: 12 }} onClick={() => handleDownloadHtml(previewDoc)}>
                  <Download size={14} /> Download
                </button>
              </div>
            )}
          </div>
          {previewDoc ? (
            <iframe
              title={previewDoc.title}
              srcDoc={previewDoc.htmlContent}
              style={{ width: '100%', height: 420, border: '1px solid var(--color-border)', borderRadius: 10, background: '#f7f9fc' }}
            />
          ) : (
            <div style={{ padding: 32, textAlign: 'center', color: 'var(--color-muted)', fontSize: 13 }}>
              Select or generate a document to preview it here.
            </div>
          )}
        </section>
      </div>

      {/* Issued Documents Registry */}
      <section>
        <h2 style={{ margin: '0 0 12px', fontSize: 18, color: 'var(--color-navy)' }}>
          Issued Letters & Certificates Registry ({documents.length})
        </h2>
        <div className="card table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Verification ID</th>
                <th>Type</th>
                <th>Recipient</th>
                <th>Role / Project</th>
                <th>Issued</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {documents.map((doc) => (
                <tr key={doc.id}>
                  <td className="mono" style={{ fontSize: 12, fontWeight: 700, color: 'var(--color-primary)' }}>
                    {doc.verificationCode}
                  </td>
                  <td><span className="badge">{doc.documentLabel}</span></td>
                  <td style={{ fontWeight: 600, color: 'var(--color-navy)' }}>{doc.recipientName}</td>
                  <td style={{ fontSize: 13 }}>{doc.recipientRoleOrCompany}</td>
                  <td style={{ fontSize: 12 }}>{doc.issueDate}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button type="button" className="btn btn-outline" style={{ padding: '4px 10px', fontSize: 12 }} onClick={() => setPreviewDoc(doc)}>
                        Preview
                      </button>
                      <button type="button" className="btn btn-outline" style={{ padding: '4px 10px', fontSize: 12 }} onClick={() => handlePrint(doc)}>
                        Print
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
