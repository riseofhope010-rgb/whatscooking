import { RECIPES } from '@/lib/data/recipes';
import Link from 'next/link';

export async function generateStaticParams() {
  const cuisines = Array.from(new Set(RECIPES.map((r: any) => r.cuisine)));
  return cuisines.map((c) => ({ cuisine: c.toLowerCase().replace(/ /g, '-') }));
}

export function generateMetadata({ params }: { params?: { cuisine?: string } }) {
  const slug = params?.cuisine ?? 'recipes';
  const cooked = slug.replace(/-/g, ' ');
  const title = `What to Cook ${cooked.charAt(0).toUpperCase() + cooked.slice(1)} Tonight — Easy Family Recipes | WhatsCooking`;
  return { title };
}

export default function CuisinePage({ params }: { params: { cuisine?: string } }) {
  const cuisine = (params?.cuisine ?? 'all').replace(/-/g, ' ');
  const normalized = cuisine.toLowerCase();
  const matches = RECIPES.filter((r: any) => r.cuisine.toLowerCase() === normalized);

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <h1 className="text-3xl font-bold">What to Cook {cuisine.charAt(0).toUpperCase() + cuisine.slice(1)} Tonight</h1>
      <div className="mt-2 text-sm text-[#6B7280]">{matches.length} family-tested recipes</div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {matches.map((r: any) => (
          <Link key={r.slug} href={`/recipes/${r.slug}`} className="rounded-xl border p-4">
            <div className="font-semibold">{r.name}</div>
            <div className="mt-2 text-sm text-[#6B7280]">{r.calories_per_serving} cal • {r.cook_time_minutes} min</div>
          </Link>
        ))}
      </div>

      <div className="mt-8 text-center">
        <Link href="/onboarding" className="inline-block rounded-full bg-[#1D6B4E] px-6 py-3 text-white font-semibold">Get daily {cuisine} meal suggestions for your whole family →</Link>
      </div>
    </div>
  );
}
