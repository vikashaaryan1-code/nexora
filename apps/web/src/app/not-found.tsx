import Link from 'next/link';
import React from 'react';

export default function NotFoundPage() {
  return (
    <div className="container-page" style={{ maxWidth: 560, paddingTop: 64 }}>
      <div className="panel" style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'center' }}>
        <span className="badge">404 • Page Not Found</span>
        <h1 style={{ margin: 0, fontSize: 26, color: 'var(--color-navy)' }}>
          Nexora Global OS — Page Not Found
        </h1>
        <p style={{ margin: 0, fontSize: 14, color: 'var(--color-muted)' }}>
          The page you requested could not be found. Return to the homepage or explore our 24 A-to-Z plans.
        </p>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link href="/" className="btn btn-primary">Go to Home</Link>
          <Link href="/pricing" className="btn btn-outline">Explore Pricing</Link>
        </div>
      </div>
    </div>
  );
}
