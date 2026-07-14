export const generateMetadata = () => ({
  title: 'Family Meal Planning Guide — How to Plan a Week of Meals | WhatsCooking',
  description: 'Complete guide to family meal planning. Save time, eat better, reduce stress. Free weekly meal planner inside.',
});

export default function MealPlanningPage() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-12 space-y-6">
      <h1 className="text-3xl font-bold">Family Meal Planning — The Complete Guide</h1>

      <section>
        <h2 className="text-xl font-semibold">Why Families Struggle with Meal Planning</h2>
        <p className="mt-2 text-sm text-[#6B7280]">Busy schedules, picky eaters, budget concerns, and repetitive meals make planning feel overwhelming. Finding time to research recipes and build shopping lists adds cognitive load, and often the task falls to one person who then bears the burden.</p>
      </section>

      <section>
        <h2 className="text-xl font-semibold">The Benefits of Planning Your Family's Meals</h2>
        <p className="mt-2 text-sm text-[#6B7280]">Planning saves money, reduces food waste, improves nutrition, and lowers daily stress. Families who plan ahead can batch cook, pick seasonal ingredients, and avoid last-minute takeout splurges.</p>
      </section>

      <section>
        <h2 className="text-xl font-semibold">How to Start Meal Planning (Step by Step)</h2>
        <ol className="mt-2 list-decimal pl-6 text-sm text-[#6B7280] space-y-2">
          <li>Assess preferences and dietary needs for each family member.</li>
          <li>Set a weekly budget and identify affordable ingredients.</li>
          <li>Pick recipes for the week and balance nutrition.</li>
          <li>Make a consolidated shopping list grouped by store sections.</li>
          <li>Prep ingredients ahead to make weeknight meals faster.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-xl font-semibold">How to Handle Picky Eaters</h2>
        <p className="mt-2 text-sm text-[#6B7280]">Involve kids in picking meals, offer two options sometimes, and gradually introduce new foods alongside favorites to expand palettes without battles.</p>
      </section>

      <section>
        <h2 className="text-xl font-semibold">Setting and Sticking to a Food Budget</h2>
        <p className="mt-2 text-sm text-[#6B7280]">Calculate per-meal cost, prioritize batch cooking, choose seasonal produce, and swap expensive proteins for legumes or eggs when helpful.</p>
      </section>

      <section>
        <h2 className="text-xl font-semibold">How WhatsCooking Automates All of This</h2>
        <p className="mt-2 text-sm text-[#6B7280]">WhatsCooking uses family preferences, health needs, budget, and historical choices to generate balanced weekly plans, shopping lists, and suggestions — all automatically and free.</p>
      </section>

      <section>
        <h2 className="text-xl font-semibold">Frequently Asked Questions</h2>
        <div className="mt-2 space-y-3 text-sm text-[#6B7280]">
          <div>
            <div className="font-semibold">How many meals should I plan per week?</div>
            <div>Plan 5-7 dinners; use leftovers for lunches.</div>
          </div>
          <div>
            <div className="font-semibold">What's a realistic weekly food budget for a family of 4?</div>
            <div>$150-250 depending on location and diet.</div>
          </div>
          <div>
            <div className="font-semibold">Can I meal plan if I have family members with dietary restrictions?</div>
            <div>Yes — WhatsCooking handles halal, vegetarian, vegan, and allergy requirements automatically.</div>
          </div>
        </div>
      </section>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'HowTo',
        name: 'How to Start Meal Planning',
        step: [
          { '@type': 'HowToStep', name: 'Assess preferences and dietary needs' },
          { '@type': 'HowToStep', name: 'Set a weekly budget' },
          { '@type': 'HowToStep', name: 'Pick recipes for the week' },
          { '@type': 'HowToStep', name: 'Make a shopping list' },
          { '@type': 'HowToStep', name: 'Prep ingredients ahead' },
        ],
      }) }} />

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: [
          { '@type': 'Question', name: 'How many meals should I plan per week?', acceptedAnswer: { '@type': 'Answer', text: 'Plan 5-7 dinners; use leftovers for lunches.' } },
          { '@type': 'Question', name: "What's a realistic weekly food budget for a family of 4?", acceptedAnswer: { '@type': 'Answer', text: '$150-250 depending on location and diet.' } },
          { '@type': 'Question', name: 'Can I meal plan if I have family members with dietary restrictions?', acceptedAnswer: { '@type': 'Answer', text: 'Yes — WhatsCooking handles halal, vegetarian, vegan, and allergy requirements automatically.' } },
        ],
      }) }} />
    </div>
  );
}
