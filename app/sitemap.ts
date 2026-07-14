import { MetadataRoute } from 'next';
import { RECIPES } from '@/lib/data/recipes';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_APP_URL || 'https://whatscooking.vercel.app';
  const pages: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: new Date(), changeFrequency: 'daily', priority: 1.0 },
    { url: `${base}/about`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${base}/how-it-works`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${base}/recipes`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${base}/meal-planning`, changeFrequency: 'monthly', priority: 0.8 },
  ];

  const recipeEntries: MetadataRoute.Sitemap = RECIPES.map((r: any) => ({ url: `${base}/recipes/${r.slug}`, changeFrequency: 'weekly', priority: 0.8 }));
  pages.push(...recipeEntries);

  const cuisines = Array.from(new Set(RECIPES.map((r: any) => r.cuisine)));
  const cuisineEntries: MetadataRoute.Sitemap = cuisines.map((c) => ({ url: `${base}/what-to-cook/${c.toLowerCase().replace(/ /g, '-')}`, changeFrequency: 'weekly', priority: 0.7 }));
  pages.push(...cuisineEntries);

  return pages;
}
