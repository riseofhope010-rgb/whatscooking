import { RECIPES } from '@/lib/data/recipes';
import Link from 'next/link';
import { notFound } from 'next/navigation';

export async function generateStaticParams() {
  return RECIPES.map((r: any) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const recipe = RECIPES.find((r: any) => r.slug === params.slug);
  if (!recipe) return { title: 'Recipe not found' };
  return {
    title: `${recipe.name} — Easy Family Recipe | WhatsCooking`,
    description: `${recipe.description} ${recipe.calories_per_serving} calories, ${recipe.cook_time_minutes} minutes. Perfect for families.`,
  };
}

function estimateNutrition(calories: number) {
  const protein = Math.max(1, Math.round(calories * 0.2 / 4));
  const carbs = Math.max(1, Math.round(calories * 0.5 / 4));
  const fat = Math.max(1, Math.round(calories * 0.3 / 9));
  return { protein, carbs, fat };
}

export default function RecipePage({ params }: { params: { slug: string } }) {
  const recipe = RECIPES.find((r: any) => r.slug === params.slug);
  if (!recipe) return notFound();

  const nutrition = estimateNutrition(recipe.calories_per_serving || 300);
  const cookIso = `PT${recipe.cook_time_minutes}M`;

  const recipeLd = {
    '@context': 'https://schema.org',
    '@type': 'Recipe',
    name: recipe.name,
    description: recipe.description,
    recipeIngredient: recipe.ingredients,
    cookTime: cookIso,
    nutrition: {
      '@type': 'NutritionInformation',
      calories: `${recipe.calories_per_serving} cal`,
      proteinContent: `${nutrition.protein} g`,
      carbohydrateContent: `${nutrition.carbs} g`,
      fatContent: `${nutrition.fat} g`,
    },
    recipeCuisine: recipe.cuisine,
    url: `${process.env.NEXT_PUBLIC_APP_URL || 'https://whatscooking.vercel.app'}/recipes/${recipe.slug}`,
  };

  const steps = [
    'Prepare ingredients.',
    'Heat oil or pan.',
    'Cook the main protein or base.',
    'Add remaining ingredients and simmer until cooked.',
    'Season to taste and adjust.',
    'Serve hot.',
    'Garnish and enjoy.',
  ];

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="text-3xl font-bold">{recipe.name}</h1>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <div className="rounded-full bg-[#F3FBF7] px-3 py-1 text-sm font-semibold text-[#1D6B4E]">{recipe.cuisine}</div>
        <div className="rounded-full bg-[#F7F7F7] px-3 py-1 text-sm">{recipe.calories_per_serving} cal</div>
        <div className="rounded-full bg-[#F7F7F7] px-3 py-1 text-sm">⏱️ {recipe.cook_time_minutes} min</div>
        {recipe.is_halal ? <div className="text-sm">🟢 Halal</div> : null}
        {recipe.is_vegetarian ? <div className="text-sm">🌿 Vegetarian</div> : null}
        {recipe.is_vegan ? <div className="text-sm">🌱 Vegan</div> : null}
      </div>

      <section className="mt-6">
        <h2 className="text-xl font-semibold">Ingredients</h2>
        <ul className="mt-2 list-disc pl-6 text-sm text-[#6B7280]">
          {recipe.ingredients.map((ing: string, i: number) => <li key={i}>{ing}</li>)}
        </ul>
      </section>

      <section className="mt-6">
        <h2 className="text-xl font-semibold">How to Make It</h2>
        <ol className="mt-2 list-decimal pl-6 text-sm text-[#6B7280]">
          {steps.slice(0, 7).map((s, i) => <li key={i}>{s}</li>)}
        </ol>
      </section>

      <aside className="mt-6 rounded-xl border p-4">
        <div className="font-semibold">Nutrition Facts</div>
        <div className="mt-2 text-sm text-[#6B7280]">Calories: {recipe.calories_per_serving}</div>
        <div className="text-sm text-[#6B7280]">Est. Protein: {nutrition.protein}g</div>
        <div className="text-sm text-[#6B7280]">Est. Carbs: {nutrition.carbs}g</div>
        <div className="text-sm text-[#6B7280]">Est. Fat: {nutrition.fat}g</div>
      </aside>

      <div className="mt-6 rounded-xl border p-6 text-center">
        <div className="font-semibold">Want {recipe.name} added to your family's meal plan automatically?</div>
        <Link href="/onboarding" className="mt-3 inline-block rounded-full bg-[#1D6B4E] px-6 py-3 text-white font-semibold">Join WhatsCooking free →</Link>
      </div>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(recipeLd) }} />
    </div>
  );
}
