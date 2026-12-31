import type { Metadata } from 'next';
import React from 'react';
import { defaultBrandConfig } from '@agency/design-tokens';
import { AppShell } from '../components/AppShell';
import './globals.css';

export const dynamic = 'force-dynamic';

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.NODE_ENV === 'production' ? 'https://nexora.akuldravin.com' : 'http://localhost:8900');

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${defaultBrandConfig.name} — International AI Digital Marketing, Software & Mobile App Agency`,
    template: `%s | ${defaultBrandConfig.name}`,
  },
  description:
    'Full-stack AI Digital Growth & Technology Agency OS: SEO, AEO/GEO, Performance Ads, Social Media Marketing, Custom Websites, SaaS, iOS/Android Mobile Apps, Automated Letters & Certificates, and Multi-Gateway QR Checkout.',
  keywords: [
    'Digital Marketing Agency',
    'AI Digital Agency OS',
    'SEO AEO GEO Optimization',
    'Social Media Marketing Agency',
    'Performance Ads Management',
    'Next.js Website Development',
    'React Native Mobile App Development',
    'Automated Certificate Generator',
    'Multi-Currency Agency Pricing',
    'UPI QR Payment Gateway',
  ],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: SITE_URL,
    siteName: defaultBrandConfig.name,
    title: `${defaultBrandConfig.name} — International AI Digital Growth & Technology Agency`,
    description: defaultBrandConfig.tagline,
  },
  twitter: {
    card: 'summary_large_image',
    title: `${defaultBrandConfig.name} — AI Digital Marketing & Full-Stack Tech Agency`,
    description: defaultBrandConfig.tagline,
  },
  robots: {
    index: true,
    follow: true,
  },
};

const JSON_LD_SCHEMA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      name: defaultBrandConfig.name,
      parentOrganization: 'Akul Dravin Group',
      url: SITE_URL,
      email: 'info@nexus.akuldravin.com',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'F1-01, Sector 15',
        addressLocality: 'Noida',
        addressRegion: 'Uttar Pradesh',
        postalCode: '201301',
        addressCountry: 'IN',
      },
      description: defaultBrandConfig.tagline,
      areaServed: ['US', 'UK', 'EU', 'UAE', 'IN'],
    },
    {
      '@type': 'ProfessionalService',
      name: `${defaultBrandConfig.name} — Digital Marketing & Software Studio`,
      url: `${SITE_URL}/pricing`,
      priceRange: '$249 - $6,999+',
      serviceType: [
        'Digital Marketing',
        'SEO, SIO, AIO & GEO Optimization',
        'Social Media Marketing',
        'Performance Advertising',
        'Website Development',
        'Mobile App Development',
        'AI Automation',
      ],
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'Nexora Global OS 24 A-to-Z Monthly & One-Time Plans',
        itemListElement: [
          { '@type': 'Offer', name: 'Social Media Marketing — Starter Monthly', price: '399', priceCurrency: 'USD' },
          { '@type': 'Offer', name: 'Website — Starter Business & Portfolio Site', price: '599', priceCurrency: 'USD' },
          { '@type': 'Offer', name: 'Flagship AI Growth OS', price: '1999', priceCurrency: 'USD' },
          { '@type': 'Offer', name: 'iOS & Android Mobile App (React Native / Expo)', price: '6999', priceCurrency: 'USD' },
        ],
      },
    },
    {
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'Do you offer both Monthly Retainers and One-Time Packages?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes. We offer 24 A-to-Z plans across Monthly Retainers (SEO, Social Media, Paid Ads, Dev Pods, AI Ops) and One-Time Fixed Packages (Websites, Shopify, SaaS MVPs, iOS/Android Mobile Apps, Audits).',
          },
        },
        {
          '@type': 'Question',
          name: 'How is client data isolated and secured?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Every client logs in with a unique personal ID and scrypt-hashed password. Sessions use cryptographic tokens with 1-ID-1-session enforcement and strict tenant + client isolation.',
          },
        },
      ],
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD_SCHEMA) }}
        />
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
