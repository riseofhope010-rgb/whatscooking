import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_APP_URL || 'https://whatscooking.vercel.app';
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/dashboard', '/chat', '/health', '/challenges', '/groups', '/network', '/notifications', '/settings', '/setup', '/house', '/api'],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
