import { CurrencyCode } from '@agency/types';

export type PaymentGatewayId =
  | 'upi_qr'
  | 'razorpay'
  | 'stripe'
  | 'paypal'
  | 'cashfree'
  | 'phonepe'
  | 'bank_wire';

export interface PaymentGatewayConfig {
  id: PaymentGatewayId;
  name: string;
  description: string;
  supportedCurrencies: CurrencyCode[];
  supportsQr: boolean;
  supportsRecurring: boolean;
  envKeyNames: string[];
  mode: 'live' | 'sandbox';
}

export interface PaymentOrder {
  orderId: string;
  tenantId: string;
  clientId?: string;
  gatewayId: PaymentGatewayId;
  invoiceId?: string;
  planId?: string;
  amountMinor: number;
  currency: CurrencyCode;
  status: 'pending' | 'paid' | 'failed';
  qrPayload?: string;
  qrSvgDataUrl?: string;
  checkoutUrl?: string;
  transactionRef?: string;
  createdAt: string;
  paidAt?: string;
}

export const paymentOrders = new Map<string, PaymentOrder>();

export function getRegisteredGateways(): PaymentGatewayConfig[] {
  return [
    {
      id: 'upi_qr',
      name: 'Instant Dynamic QR Code (UPI / BharatQR)',
      description: 'Scan with Google Pay, PhonePe, Paytm, BHIM or any UPI app for zero-fee instant settlement.',
      supportedCurrencies: ['INR', 'USD', 'AED', 'GBP', 'EUR'],
      supportsQr: true,
      supportsRecurring: false,
      envKeyNames: ['UPI_VPA', 'UPI_MERCHANT_NAME'],
      mode: process.env.UPI_VPA ? 'live' : 'sandbox',
    },
    {
      id: 'razorpay',
      name: 'Razorpay (India Cards, UPI, NetBanking)',
      description: 'Pluggable Razorpay Orders & Subscriptions API. Add RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET in .env to go live.',
      supportedCurrencies: ['INR', 'USD', 'AED', 'GBP', 'EUR'],
      supportsQr: true,
      supportsRecurring: true,
      envKeyNames: ['RAZORPAY_KEY_ID', 'RAZORPAY_KEY_SECRET'],
      mode: process.env.RAZORPAY_KEY_ID ? 'live' : 'sandbox',
    },
    {
      id: 'stripe',
      name: 'Stripe (Global Cards, Apple Pay, SEPA)',
      description: 'Pluggable Stripe Checkout & PaymentIntents API. Add STRIPE_SECRET_KEY in .env to go live.',
      supportedCurrencies: ['USD', 'EUR', 'GBP', 'AED', 'INR'],
      supportsQr: false,
      supportsRecurring: true,
      envKeyNames: ['STRIPE_SECRET_KEY'],
      mode: process.env.STRIPE_SECRET_KEY ? 'live' : 'sandbox',
    },
    {
      id: 'paypal',
      name: 'PayPal Commerce (Global)',
      description: 'Pluggable PayPal v2 Orders API for international clients. Add PAYPAL_CLIENT_ID in .env to go live.',
      supportedCurrencies: ['USD', 'EUR', 'GBP'],
      supportsQr: false,
      supportsRecurring: true,
      envKeyNames: ['PAYPAL_CLIENT_ID', 'PAYPAL_CLIENT_SECRET'],
      mode: process.env.PAYPAL_CLIENT_ID ? 'live' : 'sandbox',
    },
    {
      id: 'cashfree',
      name: 'Cashfree Payments (India)',
      description: 'Pluggable Cashfree PG API. Add CASHFREE_APP_ID & CASHFREE_SECRET_KEY in .env to go live.',
      supportedCurrencies: ['INR', 'USD'],
      supportsQr: true,
      supportsRecurring: true,
      envKeyNames: ['CASHFREE_APP_ID', 'CASHFREE_SECRET_KEY'],
      mode: process.env.CASHFREE_APP_ID ? 'live' : 'sandbox',
    },
    {
      id: 'phonepe',
      name: 'PhonePe Business PG (India)',
      description: 'Pluggable PhonePe Standard Checkout API. Add PHONEPE_MERCHANT_ID in .env to go live.',
      supportedCurrencies: ['INR'],
      supportsQr: true,
      supportsRecurring: false,
      envKeyNames: ['PHONEPE_MERCHANT_ID', 'PHONEPE_SALT_KEY'],
      mode: process.env.PHONEPE_MERCHANT_ID ? 'live' : 'sandbox',
    },
    {
      id: 'bank_wire',
      name: 'Enterprise Wire / SWIFT / NEFT / IBAN',
      description: 'Direct B2B bank transfer with automated invoice & UTR reconciliation.',
      supportedCurrencies: ['USD', 'EUR', 'GBP', 'AED', 'INR'],
      supportsQr: false,
      supportsRecurring: false,
      envKeyNames: ['AGENCY_BANK_IBAN'],
      mode: 'live',
    },
  ];
}

/**
 * Generates a deterministic, high-contrast 25x25 QR-style SVG matrix with finder patterns
 * and returns a base64-encoded data URL ready for <img> rendering on web & mobile.
 */
export function generatePaymentQrSvgDataUrl(payload: string): string {
  const size = 25;
  const cell = 8;
  const quiet = 2;
  const dim = (size + quiet * 2) * cell;

  const isFinder = (r: number, c: number) => {
    const inTopLeft = r < 7 && c < 7;
    const inTopRight = r < 7 && c >= size - 7;
    const inBottomLeft = r >= size - 7 && c < 7;
    if (!inTopLeft && !inTopRight && !inBottomLeft) return null;

    const lr = r >= size - 7 ? r - (size - 7) : r;
    const lc = c >= size - 7 ? c - (size - 7) : c;
    if (lr === 0 || lr === 6 || lc === 0 || lc === 6) return true;
    if (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4) return true;
    return false;
  };

  let hash = 2166136261;
  for (let i = 0; i < payload.length; i++) {
    hash ^= payload.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  let rects = '';
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const finder = isFinder(r, c);
      let dark = false;
      if (finder !== null) {
        dark = finder;
      } else if (r === 6 || c === 6) {
        dark = (r + c) % 2 === 0;
      } else {
        const bitSeed = Math.imul(hash ^ (r * 31 + c * 17), 2654435761) >>> 0;
        dark = (bitSeed & 1) === 1;
      }
      if (dark) {
        const x = (c + quiet) * cell;
        const y = (r + quiet) * cell;
        rects += `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" fill="#142C4B"/>`;
      }
    }
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dim} ${dim}" width="${dim}" height="${dim}"><rect width="100%" height="100%" fill="#FFFFFF"/>${rects}</svg>`;
  const encoded = Buffer.from(svg, 'utf8').toString('base64');
  return `data:image/svg+xml;base64,${encoded}`;
}
