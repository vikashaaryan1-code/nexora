'use client';

import React from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body style={{ fontFamily: 'Inter, sans-serif', padding: 40, background: '#f7f9fc', color: '#142c4b' }}>
        <div style={{ maxWidth: 520, margin: '40px auto', background: '#fff', padding: 28, borderRadius: 16, border: '1px solid #e5eaf1' }}>
          <h2 style={{ margin: '0 0 8px' }}>Nexora Global OS — Unexpected Error</h2>
          <p style={{ margin: '0 0 16px', fontSize: 14, color: '#5a6b82' }}>
            {error?.message || 'An unexpected error occurred.'}
          </p>
          <button
            type="button"
            onClick={() => reset()}
            style={{ background: '#356fc1', color: '#fff', border: 'none', padding: '10px 16px', borderRadius: 8, fontWeight: 600, cursor: 'pointer' }}
          >
            Try Again
          </button>
        </div>
      </body>
    </html>
  );
}
