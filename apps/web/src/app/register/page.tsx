'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { CheckCircle2, UserPlus } from 'lucide-react';
import { AuthUser } from '@agency/types';
import { apiFetch, setStoredToken } from '../../lib/api';

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [consent, setConsent] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<{ token: string; user: AuthUser }>(
        '/auth/register',
        {
          method: 'POST',
          body: JSON.stringify({ name, email, company }),
        },
        false
      );
      if (res.success && res.data) {
        setStoredToken(res.data.token);
        router.push('/portal');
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
    <div className="container-page" style={{ maxWidth: 480, paddingTop: 40 }}>
      <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <UserPlus size={20} color="var(--color-primary)" />
          <h1 style={{ margin: 0, fontSize: 22, color: 'var(--color-navy)' }}>
            Create Client Workspace Account
          </h1>
        </div>
        <p style={{ margin: 0, fontSize: 13, color: 'var(--color-muted)' }}>
          PUB-14: Provisions a tenant-isolated client account with portal & approval access.
        </p>

        <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <input
            className="input"
            placeholder="Full Name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            className="input"
            type="email"
            placeholder="Work Email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            className="input"
            placeholder="Company / Brand Name"
            required
            value={company}
            onChange={(e) => setCompany(e.target.value)}
          />
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--color-muted)' }}>
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} required />
            I accept the <Link href="/legal">Terms, Privacy & Data Processing Policy</Link>.
          </label>
          {error && <p style={{ margin: 0, fontSize: 13, color: 'var(--color-danger)' }}>{error}</p>}
          <button type="submit" className="btn btn-primary" disabled={loading}>
            <CheckCircle2 size={16} /> {loading ? 'Creating Workspace...' : 'Create Account'}
          </button>
        </form>

        <div style={{ fontSize: 13, color: 'var(--color-muted)' }}>
          Already have an account? <Link href="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
}
