import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.NODE_ENV === 'production' ? 'https://nexora.akuldravin.com' : 'http://localhost:8900');
  const now = new Date();

  const publicRoutes: Array<{ path: string; priority: number; changeFrequency: 'daily' | 'weekly' | 'monthly' | 'yearly' }> = [
    { path: '', priority: 1.0, changeFrequency: 'weekly' },
    { path: '/pricing', priority: 0.95, changeFrequency: 'weekly' },
    { path: '/services', priority: 0.9, changeFrequency: 'weekly' },
    { path: '/geo', priority: 0.9, changeFrequency: 'weekly' },
    { path: '/funnel', priority: 0.9, changeFrequency: 'weekly' },
    { path: '/documents', priority: 0.85, changeFrequency: 'weekly' },
    { path: '/templates', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/training', priority: 0.85, changeFrequency: 'monthly' },
    { path: '/partners', priority: 0.85, changeFrequency: 'monthly' },
    { path: '/careers', priority: 0.85, changeFrequency: 'weekly' },
    { path: '/portfolio', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/consultation', priority: 0.85, changeFrequency: 'monthly' },
    { path: '/about', priority: 0.75, changeFrequency: 'monthly' },
    { path: '/founder', priority: 0.9, changeFrequency: 'monthly' },
    { path: '/leadership', priority: 0.85, changeFrequency: 'monthly' },
    { path: '/compliance', priority: 0.8, changeFrequency: 'weekly' },
    { path: '/privacy', priority: 0.5, changeFrequency: 'yearly' },
    { path: '/terms', priority: 0.5, changeFrequency: 'yearly' },
  ];

  return publicRoutes.map((route) => ({
    url: `${baseUrl}${route.path}`,
    lastModified: now,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
