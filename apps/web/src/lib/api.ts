import { ApiResponse, CurrencyCode } from '@agency/types';

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

export interface DemoSession {
  id: string;
  email: string;
  name: string;
  role: string;
  tenantId: string;
  clientId?: string;
}

const SESSION_KEY = 'agency_os_session_token';
const CURRENCY_KEY = 'agency_os_currency';

export function getStoredToken(): string {
  if (typeof window === 'undefined') return '';
  return window.localStorage.getItem(SESSION_KEY) || '';
}

export function setStoredToken(token: string): void {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(SESSION_KEY, token);
  }
}

export function clearStoredToken(): void {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(SESSION_KEY);
  }
}

export function getStoredCurrency(): CurrencyCode {
  if (typeof window === 'undefined') return 'USD';
  return (window.localStorage.getItem(CURRENCY_KEY) as CurrencyCode) || 'USD';
}

export function setStoredCurrency(currency: CurrencyCode): void {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(CURRENCY_KEY, currency);
  }
}

export function formatMoney(minor: number, currency: CurrencyCode = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(minor / 100);
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  authRequired = true
): Promise<ApiResponse<T>> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };

  if (authRequired) {
    const token = getStoredToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
    cache: 'no-store',
  });

  const json = (await res.json()) as ApiResponse<T>;
  return json;
}
