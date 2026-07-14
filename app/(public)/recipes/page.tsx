import { RECIPES } from '@/lib/data/recipes';
import Link from 'next/link';

export const generateMetadata = () => ({
  title: 'Easy Family Recipes — Find What to Cook Tonight | WhatsCooking',
  description: 'Browse 60+ easy family recipes from 7 cuisines. Find dinner ideas, healthy meals, weekly inspiration. Free meal planner included.',
});

function cuisineEmoji(name: string) {
  const map: Record<string, string> = {
    Italian: '🇮🇹',
    Mexican: '🇲🇽',
    Indian: '🇮🇳',
    Chinese: '🇨🇳',
    American: '🇺🇸',
    'Middle Eastern': '🇸🇦',
    Japanese: '🇯🇵',
  };
  return map[name] ?? '';
}

export default function RecipesPage() {
  const cuisines = RECIPES.reduce((acc: Record<string, any>, r: any) => {
    acc[r.cuisine] = acc[r.cuisine] || [];
    acc[r.cuisine].push(r);
    return acc;
  }, {} as Record<string, any[]>);

  const cuisineEntries = Object.entries(cuisines);
  const first12 = RECIPES.slice(0, 12);

  const itemListLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    'itemListElement': RECIPES.map((r: any, i: number) => ({
      '@type': 'ListItem',
      position: i + 1,
      url: `${process.env.NEXT_PUBLIC_APP_URL || 'https://whatscooking.vercel.app'}/recipes/${r.slug}`,
    })),
  };

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <h1 className="text-3xl font-bold">Easy Family Recipes — What to Cook Tonight</h1>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
        {cuisineEntries.map(([cuisine, list]) => (
          <div key={cuisine} className="rounded-xl border p-6">
            <div className="text-lg font-semibold">{cuisineEmoji(cuisine)} {cuisine}</div>
            <div className="mt-2 text-sm text-[#6B7280]">{list.length} recipes</div>
            <div className="mt-4">
              <Link href={`/what-to-cook/${cuisine.toLowerCase().replace(/ /g, '-')}`} className="text-sm text-[#1D6B4E] hover:underline">Browse {cuisine} recipes →</Link>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-12">
        <h2 className="text-2xl font-semibold">All Recipes</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {first12.map((r: any) => (
            <Link key={r.slug} href={`/recipes/${r.slug}`} className="rounded-xl border p-4">
              <div className="font-semibold">{r.name}</div>
              <div className="mt-2 text-sm text-[#6B7280]">{r.cuisine} • {r.calories_per_serving} cal • {r.cook_time_minutes} min</div>
            </Link>
          ))}
        </div>
      </div>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListLd) }} />
    </div>
  );
}
