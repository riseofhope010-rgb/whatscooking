import CounterSection from '@/components/landing/CounterSection';
import MockChat from '@/components/landing/MockChat';
import EmailCTA from '@/components/landing/EmailCTA';

export const generateMetadata = () => ({
  title: 'WhatsCooking — What to Cook Today | Free Family Meal Planner',
  description: "Stop asking what to cook. WhatsCooking gives your family an AI meal planner with daily suggestions, family voting, health tracking, and weekly planning. Free forever.",
});

export default function LandingPage() {
  return (
    <div>
      {/* Section 1 - Hook */}
      <CounterSection />

      {/* Section 2 - The Problem */}
      <section className="mx-auto max-w-6xl px-6 py-12">
        <h2 className="text-2xl font-semibold">Sound familiar?</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border p-6 bg-amber-50">You open the fridge and stare.</div>
          <div className="rounded-xl border p-6 bg-amber-50">Someone always doesn't like what you made.</div>
          <div className="rounded-xl border p-6 bg-amber-50">You cook the same 5 meals on repeat.</div>
        </div>
      </section>

      {/* Section 3 - Solution */}
      <section className="bg-[#1D6B4E] text-white">
        <div className="mx-auto max-w-6xl px-6 py-12">
          <h2 className="text-2xl font-semibold">WhatsCooking solves this. Every day.</h2>
          <p className="mt-4 max-w-2xl text-sm">An AI that knows your family's tastes, allergies, budgets, and routines — suggesting meals, learning from votes, and planning your week automatically.</p>
        </div>
      </section>

      {/* Section 4 - How it works */}
      <section className="mx-auto max-w-6xl px-6 py-12">
        <h2 className="text-2xl font-semibold">How It Works</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border p-6">1. Create your family house — Set up in 2 minutes. Invite family.</div>
          <div className="rounded-xl border p-6">2. Tell the AI everything — tastes, allergies, health goals.</div>
          <div className="rounded-xl border p-6">3. Get 3 suggestions every day — vote and the AI learns.</div>
          <div className="rounded-xl border p-6">4. Plan, track, and improve — weekly plans, shopping lists, health tracking.</div>
        </div>
      </section>

      {/* Section 5 - Zara Demo */}
      <section className="mx-auto max-w-6xl px-6 py-12">
        <h2 className="text-2xl font-semibold">Meet your family's AI</h2>
        <div className="mt-6">
          <MockChat />
        </div>
      </section>

      {/* Section 6 - Features */}
      <section className="mx-auto max-w-6xl px-6 py-12">
        <h2 className="text-2xl font-semibold">Features</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
          <div className="rounded-xl border p-4">🍽️ Smart Suggestions</div>
          <div className="rounded-xl border p-4">🗳️ Family Voting</div>
          <div className="rounded-xl border p-4">📅 Weekly Planner</div>
          <div className="rounded-xl border p-4">❤️ Health Tracking</div>
          <div className="rounded-xl border p-4">🏆 Challenges</div>
          <div className="rounded-xl border p-4">👥 Family Network</div>
        </div>
      </section>

      {/* Section 7 - Languages */}
      <section className="mx-auto max-w-6xl px-6 py-12">
        <h2 className="text-2xl font-semibold">Available in 10 languages</h2>
        <div className="mt-4 grid grid-cols-5 gap-2 text-center text-sm">
          <div>🇺🇸 English</div>
          <div>🇪🇸 Español</div>
          <div>🇫🇷 Français</div>
          <div>🇩🇪 Deutsch</div>
          <div>🇮🇳 हिन्दी</div>
        </div>
      </section>

      {/* Section 8 - Free Forever */}
      <section className="bg-[#1D6B4E] text-white">
        <div className="mx-auto max-w-6xl px-6 py-12 text-center">
          <h2 className="text-2xl font-semibold">Free. Forever.</h2>
          <p className="mt-3 max-w-2xl mx-auto text-sm">No credit card. No hidden cost. No catch.</p>
        </div>
      </section>

      {/* Section 9 - CTA */}
      <section className="mx-auto max-w-6xl px-6 py-12">
        <h2 className="text-2xl font-semibold text-center">Get started — free, forever</h2>
        <div className="mt-6">
          <EmailCTA />
        </div>
      </section>
    </div>
  );
}
