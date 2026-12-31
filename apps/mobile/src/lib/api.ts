import { ApiResponse, CurrencyCode } from '@agency/types';

export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

let activeToken = 'demo-token-usr-admin-1';
let activeCurrency: CurrencyCode = 'USD';

export function getMobileToken(): string {
  return activeToken;
}

export function setMobileToken(token: string): void {
  activeToken = token;
}

export function getMobileCurrency(): CurrencyCode {
  return activeCurrency;
}

export function setMobileCurrency(currency: CurrencyCode): void {
  activeCurrency = currency;
}

export async function mobileApiFetch<T>(
  path: string,
  options: RequestInit = {},
  authenticated = true
): Promise<ApiResponse<T>> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };

  if (authenticated) {
    headers.Authorization = `Bearer ${activeToken}`;
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  return (await res.json()) as ApiResponse<T>;
}

export function formatMobileMoney(minor: number, currency: CurrencyCode): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(minor / 100);
}
