'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { defaultBrandConfig } from '@agency/design-tokens';
import { AuthUser, CurrencyCode } from '@agency/types';
import {
  Award,
  Bot,
  Briefcase,
  Building2,
  CreditCard,
  Globe,
  Layers,
  Lock,
  LogOut,
  Menu,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import {
  apiFetch,
  clearStoredToken,
  getStoredCurrency,
  getStoredToken,
  setStoredCurrency,
} from '../lib/api';
import { NexoraAiChatbot } from './NexoraAiChatbot';

const NAV_ITEMS = [
  { href: '/', label: 'Home', icon: Globe, minRole: 'public' as const },
  { href: '/about', label: 'About', icon: Globe, minRole: 'public' as const },
  { href: '/founder', label: 'Founder & CEO', icon: UserCheck, minRole: 'public' as const },
  { href: '/leadership', label: 'Leadership', icon: Briefcase, minRole: 'public' as const },
  { href: '/pricing', label: 'Pricing A-Z', icon: CreditCard, minRole: 'public' as const },
  { href: '/services', label: 'Quote Builder', icon: Layers, minRole: 'public' as const },
  { href: '/geo', label: 'GEO Engine', icon: Globe, minRole: 'public' as const },
  { href: '/funnel', label: '2027 Funnel', icon: Layers, minRole: 'public' as const },
  { href: '/documents', label: 'Letters & Certs', icon: Award, minRole: 'public' as const },
  { href: '/templates', label: 'Templates', icon: Layers, minRole: 'public' as const },
  { href: '/training', label: 'PPT & Training', icon: Award, minRole: 'public' as const },
  { href: '/partners', label: 'Affiliates', icon: Globe, minRole: 'public' as const },
  { href: '/careers', label: 'Careers', icon: Briefcase, minRole: 'public' as const },
  { href: '/portfolio', label: 'Portfolio', icon: Globe, minRole: 'public' as const },
  { href: '/portal', label: 'My Dashboard', icon: Building2, minRole: 'auth' as const },
  { href: '/admin', label: 'Admin OS', icon: ShieldCheck, minRole: 'admin' as const },
  { href: '/head-branch', label: 'Head Branch', icon: Building2, minRole: 'head' as const },
  { href: '/branches', label: 'Branches', icon: Building2, minRole: 'branch' as const },
  { href: '/payroll', label: 'Payroll', icon: CreditCard, minRole: 'staff' as const },
  { href: '/compliance', label: 'Compliance', icon: ShieldCheck, minRole: 'public' as const },
  { href: '/ai', label: 'AI Console (55)', icon: Bot, minRole: 'ai' as const },
  { href: '/workspace', label: 'Employee & Dev', icon: Briefcase, minRole: 'staff' as const },
];

const PROTECTED_ROUTES = ['/portal', '/admin', '/head-branch', '/branches', '/payroll', '/ai', '/workspace'];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    setCurrency(getStoredCurrency());
    const token = getStoredToken();
    if (!token) {
      setAuthChecked(true);
      return;
    }
    apiFetch<AuthUser>('/users/me')
      .then((res) => {
        if (res.success && res.data) {
          setCurrentUser(res.data);
        } else {
          clearStoredToken();
          setCurrentUser(null);
        }
      })
      .catch(() => {})
      .finally(() => setAuthChecked(true));
  }, []);

  const handleLogout = async () => {
    try {
      await apiFetch('/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    clearStoredToken();
    setCurrentUser(null);
    window.location.href = '/login';
  };

  const handleCurrencyChange = (next: CurrencyCode) => {
    setStoredCurrency(next);
    setCurrency(next);
    window.dispatchEvent(new CustomEvent('agency:currency-changed', { detail: next }));
  };

  const isClient = currentUser?.role === 'client_admin' || currentUser?.role === 'client_viewer';
  const isAdmin =
    currentUser?.role === 'super_admin' || currentUser?.role === 'agency_admin';
  const isHeadBranch = isAdmin || currentUser?.role === 'branch_head';
  const isBranchLevel = isHeadBranch || currentUser?.role === 'branch_manager';
  const isAiLevel = isAdmin || currentUser?.role === 'ai_operator';
  const isStaff = Boolean(currentUser && !isClient);

  const visibleNavItems = NAV_ITEMS.filter((item) => {
    if (item.minRole === 'public') return true;
    if (item.minRole === 'auth') return Boolean(currentUser && isClient);
    if (item.minRole === 'admin') return isAdmin;
    if (item.minRole === 'head') return isHeadBranch;
    if (item.minRole === 'branch') return isBranchLevel;
    if (item.minRole === 'ai') return isAiLevel;
    if (item.minRole === 'staff') return isStaff;
    return false;
  });

  const currentPath = pathname || '';
  const needsAuth = PROTECTED_ROUTES.includes(currentPath);
  const unauthenticatedBlock = authChecked && needsAuth && !currentUser;
  const roleBlock =
    authChecked &&
    currentUser &&
    ((currentPath === '/admin' && !isAdmin) ||
      (currentPath === '/head-branch' && !isHeadBranch) ||
      (currentPath === '/branches' && !isBranchLevel) ||
      (currentPath === '/payroll' && !isStaff) ||
      (currentPath === '/ai' && !isAiLevel) ||
      (currentPath === '/workspace' && !isStaff));

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 40,
          background: 'rgba(255, 255, 255, 0.94)',
          backdropFilter: 'blur(8px)',
          borderBottom: '1px solid var(--color-border)',
        }}
      >
        <div
          style={{
            maxWidth: 1360,
            margin: '0 auto',
            padding: '12px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <Link
            href="/"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              textDecoration: 'none',
              color: 'var(--color-navy)',
              fontWeight: 700,
              fontSize: 16,
              flexShrink: 0,
            }}
          >
            <img
              src="/images/nexora-symbol.jpg"
              alt={defaultBrandConfig.name}
              style={{ height: 38, width: 38, borderRadius: 10, objectFit: 'cover', border: '1px solid var(--color-border)' }}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = 'none';
              }}
            />
            <span>{defaultBrandConfig.name}</span>
          </Link>

          <nav
            aria-label="Primary Navigation"
            style={{ display: 'none', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}
            className="desktop-nav"
          >
            {visibleNavItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    padding: '6px 8px',
                    borderRadius: 8,
                    fontSize: 12.5,
                    fontWeight: 600,
                    whiteSpace: 'nowrap',
                    textDecoration: 'none',
                    color: active ? 'var(--color-primary)' : 'var(--color-navy)',
                    background: active ? 'var(--color-soft-blue)' : 'transparent',
                  }}
                >
                  <Icon size={15} />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <select
              aria-label="Display Currency"
              className="select"
              value={currency}
              onChange={(e) => handleCurrencyChange(e.target.value as CurrencyCode)}
              style={{ width: 'auto', padding: '6px 10px', fontSize: 13 }}
            >
              {defaultBrandConfig.supportedCurrencies.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            {currentUser ? (
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span className="badge badge-success desktop-role" style={{ display: 'none', fontSize: 11.5 }}>
                  <UserCheck size={13} /> {currentUser.name}
                </span>
                <button
                  type="button"
                  className="btn btn-outline"
                  style={{ padding: '6px 10px', fontSize: 12 }}
                  onClick={handleLogout}
                >
                  <LogOut size={14} /> Sign Out
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="btn btn-primary"
                style={{ padding: '7px 14px', fontSize: 13, flexShrink: 0 }}
              >
                <Lock size={14} /> Login / Register
              </Link>
            )}

            <button
              type="button"
              aria-label="Toggle Menu"
              className="btn btn-outline mobile-menu-btn"
              onClick={() => setMobileOpen((v) => !v)}
              style={{ padding: '7px 10px' }}
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div
            style={{
              borderTop: '1px solid var(--color-border)',
              background: '#fff',
              padding: 16,
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            {visibleNavItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '10px 12px',
                    borderRadius: 8,
                    fontSize: 14,
                    fontWeight: 600,
                    textDecoration: 'none',
                    color: active ? 'var(--color-primary)' : 'var(--color-navy)',
                    background: active ? 'var(--color-soft-blue)' : 'transparent',
                  }}
                >
                  <Icon size={16} />
                  {item.label}
                </Link>
              );
            })}
            {currentUser ? (
              <button type="button" className="btn btn-outline" onClick={handleLogout}>
                <LogOut size={15} /> Sign Out ({currentUser.name})
              </button>
            ) : (
              <Link href="/login" className="btn btn-primary" onClick={() => setMobileOpen(false)}>
                <Lock size={15} /> Sign In
              </Link>
            )}
          </div>
        )}
      </header>

      <main style={{ flex: 1 }}>
        {unauthenticatedBlock ? (
          <div className="container-page" style={{ maxWidth: 560, paddingTop: 48 }}>
            <div className="panel" style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'center' }}>
              <span className="badge"><Lock size={13} /> Authentication Required</span>
              <h1 style={{ margin: 0, fontSize: 22, color: 'var(--color-navy)' }}>
                Sign in with your Personal ID & Password
              </h1>
              <p style={{ margin: 0, fontSize: 14, color: 'var(--color-muted)' }}>
                Har user ka dashboard strictly isolated hai. Apna dashboard dekhne ke liye apni ID aur password se sign in karein.
              </p>
              <Link href="/login" className="btn btn-primary">
                <Lock size={15} /> Go to Secure Sign-In
              </Link>
            </div>
          </div>
        ) : roleBlock ? (
          <div className="container-page" style={{ maxWidth: 620, paddingTop: 48 }}>
            <div className="panel" style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'center' }}>
              <span className="badge badge-danger"><Lock size={13} /> Access Restricted • Strict ID Isolation</span>
              <h1 style={{ margin: 0, fontSize: 22, color: 'var(--color-navy)' }}>
                You do not have permission to access this workspace.
              </h1>
              <p style={{ margin: 0, fontSize: 14, color: 'var(--color-muted)' }}>
                Signed in as <strong>{currentUser?.name}</strong> ({currentUser?.role}). You can only access your own authorized dashboard.
              </p>
              <Link href={isClient ? '/portal' : '/workspace'} className="btn btn-primary">
                Go to My Authorized Dashboard
              </Link>
            </div>
          </div>
        ) : (
          children
        )}
      </main>

      <footer
        style={{
          borderTop: '1px solid var(--color-border)',
          background: '#fff',
          padding: '20px 16px',
          marginTop: 48,
        }}
      >
        <div
          style={{
            maxWidth: 1360,
            margin: '0 auto',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            gap: 12,
            fontSize: 13,
            color: 'var(--color-muted)',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span>
              <strong>{defaultBrandConfig.name}</strong> • <strong>{defaultBrandConfig.poweredBy}</strong>
            </span>
            <span style={{ fontSize: 12 }}>
              HQ: {defaultBrandConfig.officeAddress} • {defaultBrandConfig.emails.info} | {defaultBrandConfig.emails.sales} | {defaultBrandConfig.emails.support} | {defaultBrandConfig.emails.hr}
            </span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
            <Link href="/about" style={{ color: 'var(--color-navy)', textDecoration: 'none', fontWeight: 600 }}>About</Link>
            <Link href="/founder" style={{ color: 'var(--color-navy)', textDecoration: 'none', fontWeight: 600 }}>Founder &amp; CEO</Link>
            <Link href="/leadership" style={{ color: 'var(--color-navy)', textDecoration: 'none', fontWeight: 600 }}>Leadership</Link>
            <Link href="/pricing" style={{ color: 'var(--color-navy)', textDecoration: 'none', fontWeight: 600 }}>Pricing A–Z</Link>
            <Link href="/documents" style={{ color: 'var(--color-navy)', textDecoration: 'none', fontWeight: 600 }}>Letters & Certs</Link>
            <Link href="/consultation" style={{ color: 'var(--color-navy)', textDecoration: 'none', fontWeight: 600 }}>Book Call</Link>
            <Link href="/privacy" style={{ color: 'var(--color-navy)', textDecoration: 'none', fontWeight: 600 }}>Privacy (DPDP/GDPR)</Link>
            <Link href="/terms" style={{ color: 'var(--color-navy)', textDecoration: 'none', fontWeight: 600 }}>Terms & SLA</Link>
          </div>
        </div>
      </footer>

      <NexoraAiChatbot />
    </div>
  );
}
