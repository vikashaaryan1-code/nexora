import { CurrencyCode, QuoteCalculationInput, QuoteCalculationResult } from '@agency/types';
import { COUNTRY_PROFILES, EXCHANGE_RATES_FROM_USD, SERVICE_CATALOG } from '../data/seedStore.js';

const COMPLEXITY_MULTIPLIER: Record<QuoteCalculationInput['complexity'], number> = {
  standard: 0,
  growth: 0.35,
  enterprise: 0.75,
};

const REGION_MULTIPLIER: Record<QuoteCalculationInput['region'], number> = {
  US: 0.1,
  UK: 0.08,
  EU: 0.08,
  UAE: 0.05,
  IN: -0.15,
};

const ADDON_PRICES_USD_MINOR: Record<string, number> = {
  multilingual: 80000,
  priority_sla: 60000,
  dedicated_ai_agent: 120000,
  security_hardening: 95000,
};

export function formatMinorCurrency(minor: number, currency: CurrencyCode): string {
  const major = minor / 100;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(major);
}

export function calculateInternationalQuote(input: QuoteCalculationInput): QuoteCalculationResult {
  const service = SERVICE_CATALOG.find((s) => s.id === input.serviceId);
  if (!service) {
    throw new Error(`Unknown serviceId: ${input.serviceId}`);
  }

  const rate = EXCHANGE_RATES_FROM_USD[input.currency] ?? 1;
  const baseAmountMinor = Math.round(service.basePriceMinor * rate);

  const addOnsUsdMinor = input.addOns.reduce(
    (sum, key) => sum + (ADDON_PRICES_USD_MINOR[key] ?? 0),
    0
  );
  const addOnsMinor = Math.round(addOnsUsdMinor * rate);
  const complexityAdjustmentMinor = Math.round(
    baseAmountMinor * COMPLEXITY_MULTIPLIER[input.complexity]
  );
  const regionalAdjustmentMinor = Math.round(
    baseAmountMinor * REGION_MULTIPLIER[input.region]
  );

  const preDiscount =
    baseAmountMinor + addOnsMinor + complexityAdjustmentMinor + regionalAdjustmentMinor;
  const discountPct = Math.min(Math.max(input.discountPercent ?? 0, 0), 30);
  const discountMinor = Math.round((preDiscount * discountPct) / 100);
  const taxableMinor = Math.max(preDiscount - discountMinor, 0);

  const country = COUNTRY_PROFILES.find((c) => c.code === input.region);
  const taxRatePercent = country?.defaultTaxPercent ?? 0;
  const taxMinor = Math.round((taxableMinor * taxRatePercent) / 100);
  const totalMinor = taxableMinor + taxMinor;

  const validUntil = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString();

  return {
    serviceId: service.id,
    serviceName: service.name,
    currency: input.currency,
    exchangeRateToUsd: rate,
    baseAmountMinor,
    addOnsMinor,
    complexityAdjustmentMinor,
    regionalAdjustmentMinor,
    discountMinor,
    taxRatePercent,
    taxMinor,
    totalMinor,
    formattedTotal: formatMinorCurrency(totalMinor, input.currency),
    validUntil,
  };
}
