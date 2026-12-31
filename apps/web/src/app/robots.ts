import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.NODE_ENV === 'production' ? 'https://nexora.akuldravin.com' : 'http://localhost:8900');
  const allowPublic = [
    '/',
    '/pricing',
    '/services',
    '/documents',
    '/templates',
    '/training',
    '/partners',
    '/careers',
    '/portfolio',
    '/geo',
    '/funnel',
    '/consultation',
    '/about',
    '/founder',
    '/leadership',
    '/compliance',
    '/privacy',
    '/terms',
    '/llms.txt',
    '/llms-full.txt',
  ];
  const disallowPrivate = ['/portal', '/admin', '/head-branch', '/branches', '/ai', '/workspace', '/login', '/api/'];

  return {
    rules: [
      { userAgent: '*', allow: allowPublic, disallow: disallowPrivate },
      { userAgent: 'GPTBot', allow: allowPublic, disallow: disallowPrivate },
      { userAgent: 'OAI-SearchBot', allow: allowPublic, disallow: disallowPrivate },
      { userAgent: 'PerplexityBot', allow: allowPublic, disallow: disallowPrivate },
      { userAgent: 'ClaudeBot', allow: allowPublic, disallow: disallowPrivate },
      { userAgent: 'Google-Extended', allow: allowPublic, disallow: disallowPrivate },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
