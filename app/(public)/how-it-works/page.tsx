export const generateMetadata = () => ({
  title: "How WhatsCooking Works — AI Family Meal Planning",
  description: "See how WhatsCooking's AI learns your family and plans perfect meals every day. Free forever.",
});

export default function HowItWorksPage() {
  const steps = [
    { n: 1, emoji: '🏠', title: 'Create your family house', desc: 'Set up in 2 minutes. Give it a name. Name your AI. Invite your family.' },
    { n: 2, emoji: '💬', title: "Tell the AI everything", desc: "Food loves, dislikes, allergies, health goals, cultural rules. The AI listens and remembers everything." },
    { n: 3, emoji: '🍽️', title: 'Get 3 suggestions every day', desc: 'Breakfast, lunch, dinner. Family votes. AI learns from every vote. No more arguments.' },
    { n: 4, emoji: '📅', title: 'Plan, track, and improve', desc: 'Weekly meal plans, shopping lists, health tracking, family challenges. All in one place.' },
  ];

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-6 py-12">
      <h1 className="text-3xl font-bold">How WhatsCooking Works</h1>

      <div className="grid gap-4 sm:grid-cols-2">
        {steps.map((s) => (
          <div key={s.n} className="rounded-xl border border-[#E7DCCB] p-6">
            <div className="flex items-start gap-4">
              <div className="text-3xl text-[#1D6B4E]">{s.emoji}</div>
              <div>
                <div className="text-lg font-semibold">{s.title}</div>
                <div className="mt-2 text-sm text-[#6B7280]">{s.desc}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 text-center">
        <div className="text-xl font-semibold">Ready to end the daily 'what to cook?' question?</div>
        <a href="/onboarding" className="mt-3 inline-block rounded-full bg-[#1D6B4E] px-6 py-3 text-white font-semibold">Get started — it's free</a>
      </div>
    </div>
  );
}
