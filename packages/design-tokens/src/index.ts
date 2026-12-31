/**
 * Replaceable Brand Identity & Design Token System (PRD Section 11)
 * Neutral, replaceable identity layer — never hard-code provisional names in components.
 */

export interface BrandConfig {
  name: string;
  shortName: string;
  poweredBy: string;
  tagline: string;
  domain: string;
  supportEmail: string;
  emails: {
    info: string;
    sales: string;
    support: string;
    hr: string;
    billing: string;
    partners: string;
  };
  officeAddress: string;
  defaultCurrency: 'USD' | 'EUR' | 'GBP' | 'AED' | 'INR';
  supportedCurrencies: Array<'USD' | 'EUR' | 'GBP' | 'AED' | 'INR'>;
  defaultLocale: string;
  supportedLocales: string[];
  logoMarkText: string;
}

export const defaultBrandConfig: BrandConfig = {
  name: process.env.NEXT_PUBLIC_BRAND_NAME || 'Nexora Global OS',
  shortName: process.env.NEXT_PUBLIC_BRAND_SHORT || 'NEXORA',
  poweredBy: 'Powered by Akul Dravin Group',
  tagline: 'International AI Digital Growth & Technology Agency',
  domain: process.env.NEXT_PUBLIC_BRAND_DOMAIN || 'nexora.akuldravin.com',
  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || 'info@nexus.akuldravin.com',
  emails: {
    info: 'info@nexus.akuldravin.com',
    sales: 'sales@nexus.akuldravin.com',
    support: 'support@nexus.akuldravin.com',
    hr: 'hr@nexus.akuldravin.com',
    billing: 'billing@nexus.akuldravin.com',
    partners: 'partners@nexus.akuldravin.com',
  },
  officeAddress: 'F1-01, Sector 15, Noida, Uttar Pradesh, India - 201301',
  defaultCurrency: 'USD',
  supportedCurrencies: ['USD', 'EUR', 'GBP', 'AED', 'INR'],
  defaultLocale: 'en-US',
  supportedLocales: ['en-US', 'en-GB', 'en-AE', 'hi-IN', 'de-DE'],
  logoMarkText: 'N',
};

export const designTokens = {
  colors: {
    navy: '#142C4B',
    primaryBlue: '#356FC1',
    softBlue: '#EAF1FA',
    canvas: '#F7F9FC',
    surface: '#FFFFFF',
    border: '#E5EAF1',
    text: '#202B3A',
    mutedText: '#5A6B82',
    success: '#0F9D58',
    warning: '#D97706',
    danger: '#DC2626',
  },
  typography: {
    fontSans: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    fontMono: "'JetBrains Mono', ui-monospace, SFMono-Regular, monospace",
  },
  spacing: [4, 8, 12, 16, 24, 32, 48, 64] as const,
  radii: {
    control: '8px',
    card: '12px',
    panel: '20px',
    hero: '24px',
  },
  breakpoints: {
    smallMobile: 320,
    mobile: 480,
    tablet: 768,
    desktop: 1024,
    wideDesktop: 1440,
  },
} as const;
