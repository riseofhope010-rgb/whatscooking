import Link from 'next/link';

export const generateMetadata = () => ({
  title: 'About WhatsCooking — Why We Built This',
  description: "WhatsCooking is the world's first free family food AI. Here's why we built it.",
});

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 px-6 py-12">
      <h1 className="text-3xl font-bold">Why We Built WhatsCooking</h1>

      <section>
        <h2 className="text-xl font-semibold">The Problem</h2>
        <p className="mt-2 text-sm text-[#6B7280]">Every family asks "what to cook?" every single day. It wastes 20+ minutes of mental energy. It causes family arguments. It leads to unhealthy last-minute decisions.</p>
      </section>

      <section>
        <h2 className="text-xl font-semibold">The Solution</h2>
        <p className="mt-2 text-sm text-[#6B7280]">An AI that knows your whole family — every person's taste, health condition, cultural food rules, budget, and history. It solves the question before you even ask it.</p>
      </section>

      <section>
        <h2 className="text-xl font-semibold">Why It's Free</h2>
        <p className="mt-2 text-sm text-[#6B7280]">Food intelligence should not be a luxury. Every family deserves great meals, regardless of income. WhatsCooking is and will always be free.</p>
      </section>

      <section>
        <h2 className="text-xl font-semibold">The Vision</h2>
        <p className="mt-2 text-sm text-[#6B7280]">Family Food Intelligence. Food is the entry point. But the real product is a family brain — an AI that keeps the whole household connected, healthy, and happy through the shared ritual of eating.</p>
      </section>

      <div className="mt-6 text-center">
        <Link href="/onboarding" className="inline-block rounded-full bg-[#1D6B4E] px-6 py-3 text-white font-semibold">Create your family's AI today — free, forever →</Link>
      </div>
    </div>
  );
}
