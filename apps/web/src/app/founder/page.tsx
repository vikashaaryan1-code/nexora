import type { Metadata } from 'next';
import React from 'react';
import { FounderProfileView } from '../../components/FounderProfileView';

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.NODE_ENV === 'production' ? 'https://nexora.akuldravin.com' : 'http://localhost:8900');

export const metadata: Metadata = {
  title: 'Vikash Kumar — Founder, Director & CEO | Nexora Global OS',
  description:
    'Meet Vikash Kumar, Founder, Director and Chief Executive Officer (CEO) of Nexora Global OS — an international AI digital marketing, technology, and automation agency.',
  keywords: [
    'Nexora Global OS Founder',
    'Vikash Kumar Founder',
    'Nexora Global OS CEO',
    'Nexora Global OS Leadership',
    'Nexora Global OS Digital Marketing Agency',
    'AI Digital Transformation Agency',
  ],
  alternates: { canonical: '/founder' },
  openGraph: {
    title: 'Vikash Kumar — Founder, Director & CEO | Nexora Global OS',
    description:
      'Building a Smarter Digital World with AI & Innovation. Official executive profile of Vikash Kumar, Founder & CEO of Nexora Global OS.',
    url: `${SITE_URL}/founder`,
    type: 'profile',
    images: [{ url: '/images/founder-vikash-kumar.jpg', alt: 'Vikash Kumar — Founder & CEO of Nexora Global OS' }],
  },
};

const PERSON_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Vikash Kumar',
  jobTitle: 'Founder, Director & Chief Executive Officer (CEO)',
  worksFor: {
    '@type': 'Organization',
    name: 'Nexora Global OS',
    parentOrganization: 'Akul Dravin Group',
    url: SITE_URL,
  },
  image: `${SITE_URL}/images/founder-vikash-kumar.jpg`,
  url: `${SITE_URL}/founder`,
  email: 'info@nexus.akuldravin.com',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'F1-01, Sector 15',
    addressLocality: 'Noida',
    addressRegion: 'Uttar Pradesh',
    postalCode: '201301',
    addressCountry: 'IN',
  },
};

export default function FounderPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(PERSON_JSON_LD) }}
      />
      <FounderProfileView />
    </>
  );
}
