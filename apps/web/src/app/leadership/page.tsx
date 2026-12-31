import type { Metadata } from 'next';
import React from 'react';
import { LeadershipDirectoryView } from '../../components/LeadershipDirectoryView';

export const metadata: Metadata = {
  title: 'Corporate Leadership & Organization | Nexora Global OS',
  description:
    'Explore the executive leadership structure of Nexora Global OS, led by Founder, Director & CEO Vikash Kumar.',
  keywords: [
    'Nexora Global OS Leadership',
    'Vikash Kumar Founder',
    'Nexora Global OS CEO',
    'AI Digital Transformation Agency',
  ],
  alternates: { canonical: '/leadership' },
};

export default function LeadershipPage() {
  return <LeadershipDirectoryView />;
}
