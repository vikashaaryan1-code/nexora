'use client';

import React, { useState } from 'react';
import { AuthUser } from '@agency/types';
import { CheckCircle2, Lock, ShieldCheck, UserPlus } from 'lucide-react';
import { apiFetch, setStoredToken } from '../../lib/api';

const SEED_ACCOUNTS = [
  { label: '1. Super Admin', email: 'admin@brand.com', role: 'super_admin' },
  { label: '2. Head Branch (HQ)', email: 'head@brand.com', role: 'branch_head' },
  { label: '3. Branch Manager (Delhi)', email: 'delhi@brand.com', role: 'branch_manager' },
  { label: '4. Employee / Dev', email: 'dev@brand.com', role: 'employee' },
  { label: '5. AI Operator', email: 'ai-ops@brand.com', role: 'ai_operator' },
  { label: '6. Client A (Aurora Lux)', email: 'client-a@auroralux.com', role: 'client_admin' },
  { label: '7. Client B (Nordic FinTech)', email: 'client-b@nordicfintech.eu', role: 'client_admin' },
];

export default function LoginPage() {
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regCompany, setRegCompany] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const redirectByRole = (user: AuthUser) => {
    if (user.role === 'client_admin' || user.role === 'client_viewer') {
      window.location.href = '/portal';
    } else if (user.role === 'branch_head') {
      window.location.href = '/head-branch';
    } else if (user.role === 'branch_manager') {
      window.location.href = '/branches';
    } else if (user.role === 'ai_operator') {
      window.location.href = '/ai';
    } else if (user.role === 'employee') {
      window.location.href = '/workspace';
    } else {
      window.location.href = '/admin';
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<{ token: string; user: AuthUser }>(
        '/auth/login',
        {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        },
        false
      );
      if (res.success && res.data) {
        setStoredToken(res.data.token);
        redirectByRole(res.data.user);
      } else {
        setError(res.error?.message || 'Invalid email or password.');
      }
    } catch {
      setError('API server is not reachable.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<{ token: string; user: AuthUser }>(
        '/auth/register',
        {
          method: 'POST',
          body: JSON.stringify({
            name: regName,
            email: regEmail,
            password: regPassword,
            company: regCompany,
          }),
        },
        false
      );
      if (res.success && res.data) {
        setStoredToken(res.data.token);
        window.location.href = '/portal';
      } else {
        setError(res.error?.message || 'Registration failed.');
      }
    } catch {
      setError('API server is not reachable.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-page" style={{ maxWidth: 540, paddingTop: 32 }}>
      <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Lock size={20} color="var(--color-primary)" />
            <h1 style={{ margin: 0, fontSize: 22, color: 'var(--color-navy)' }}>
              Secure ID & Password Sign-In
            </h1>
          </div>
          <span className="badge badge-success"><ShieldCheck size={13} /> 1 ID = 1 Active Session</span>
        </div>

        <p style={{ margin: 0, fontSize: 13, color: 'var(--color-muted)' }}>
          Har user sirf apni ID aur password se apna personal dashboard khol sakta hai. Kisi aur client ya admin ka data dekhna possible nahi hai.
        </p>

        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className={`btn ${tab === 'login' ? 'btn-navy' : 'btn-outline'}`}
            style={{ flex: 1 }}
            onClick={() => { setTab('login'); setError(null); }}
          >
            Sign In
          </button>
          <button
            type="button"
            className={`btn ${tab === 'register' ? 'btn-navy' : 'btn-outline'}`}
            style={{ flex: 1 }}
            onClick={() => { setTab('register'); setError(null); }}
          >
            <UserPlus size={15} /> Create Personal Client ID
          </button>
        </div>

        {tab === 'login' ? (
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                Email / Login ID
              </label>
              <input
                className="input"
                type="email"
                required
                placeholder="e.g. client@auroralux.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                Password
              </label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  className="input"
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="btn btn-outline"
                  style={{ padding: '0 12px', fontSize: 12, whiteSpace: 'nowrap' }}
                  onClick={() => setShowPassword((v) => !v)}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>
            {error && <div className="badge badge-danger">{error}</div>}
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Verifying Credentials...' : 'Sign In to My Dashboard'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>Full Name</label>
              <input className="input" required placeholder="e.g. Priya Sharma" value={regName} onChange={(e) => setRegName(e.target.value)} />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>Work Email</label>
              <input className="input" type="email" required placeholder="priya@mybrand.com" value={regEmail} onChange={(e) => setRegEmail(e.target.value)} />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>Password (min 8 chars)</label>
              <input className="input" type="password" minLength={8} required placeholder="Create a strong password" value={regPassword} onChange={(e) => setRegPassword(e.target.value)} />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>Company / Brand Name</label>
              <input className="input" required placeholder="e.g. MyBrand D2C" value={regCompany} onChange={(e) => setRegCompany(e.target.value)} />
            </div>
            {error && <div className="badge badge-danger">{error}</div>}
            <button type="submit" className="btn btn-primary" disabled={loading}>
              <CheckCircle2 size={16} /> {loading ? 'Creating Isolated Account...' : 'Create My Isolated Client Dashboard'}
            </button>
          </form>
        )}

        <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: 12, fontSize: 12, color: 'var(--color-muted)' }}>
          <strong style={{ color: 'var(--color-navy)' }}>Seeded Test Accounts (Password: <span className="mono">AgencyOS#2026</span>):</strong>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
            {SEED_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                type="button"
                className="btn btn-outline"
                style={{ padding: '4px 10px', fontSize: 11.5 }}
                onClick={() => {
                  setTab('login');
                  setEmail(acc.email);
                  setPassword('AgencyOS#2026');
                  setError(null);
                }}
              >
                {acc.label}
              </button>
            ))}
          </div>
        </div>

        {/* Step-by-Step Registration & Onboarding Guide */}
        <div style={{ background: 'var(--color-canvas)', border: '1px solid var(--color-border)', borderRadius: 12, padding: 14, fontSize: 12.5, color: 'var(--color-text)' }}>
          <strong style={{ color: 'var(--color-navy)', display: 'block', marginBottom: 6 }}>
            Registration Kaise Karein (Step-by-Step Guide):
          </strong>
          <ol style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 4, lineHeight: 1.5 }}>
            <li>Upar <strong>"Create Personal Client ID"</strong> tab par click karein.</li>
            <li>Apna Full Name, Work Email, Strong Password (min 8 characters), aur Company/Brand Name bharein.</li>
            <li>Submit karte hi aapka unique isolated <strong>Client ID</strong> generate hoga aur aapka personal <strong>/portal</strong> dashboard khul jayega.</li>
            <li><strong>1 ID = 1 Active Session:</strong> Kisi aur device/browser se login karne par purana session automatically logout ho jata hai.</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
