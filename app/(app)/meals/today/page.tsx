'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useHouse } from '@/hooks/useHouse';
import { MealVoting } from '@/components/meals/MealVoting';
import { Button } from '@/components/ui/Button';
import type { Meal } from '@/types';

const TABS = ['Breakfast', 'Lunch', 'Dinner'] as const;

type MealTab = (typeof TABS)[number];

export default function TodayMealsPage() {
  const { house, currentMember, isAdmin } = useHouse();
  const houseId = house?.id ?? '';
  const [activeTab, setActiveTab] = useState<MealTab>('Dinner');
  const [meals, setMeals] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeMealId, setActiveMealId] = useState<string | null>(null);

  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const refreshMeals = useCallback(async () => {
    if (!houseId) {
      return;
    }

    setLoading(true);
    const query = new URLSearchParams({ houseId, date: today, mealType: activeTab.toLowerCase() });
    const response = await fetch(`/api/meals?${query.toString()}`);
    const payload = await response.json();
    setMeals(payload.meals ?? []);
    setLoading(false);
  }, [activeTab, houseId, today]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void refreshMeals();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [refreshMeals]);

  async function handleSuggest() {
    if (!houseId) {
      return;
    }

    const response = await fetch('/api/meals/suggest', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ houseId, mealType: activeTab.toLowerCase(), date: today }),
    });

    if (response.ok) {
      void refreshMeals();
    }
  }

  async function handleVote(mealId: string, rating: number) {
    if (!currentMember?.id) {
      return;
    }

    const response = await fetch('/api/meals/vote', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mealId, memberId: currentMember.id, rating }),
    });

    if (response.ok) {
      setActiveMealId(mealId);
      void refreshMeals();
    }
  }

  async function handleApprove(mealId: string) {
    await fetch('/api/meals/approve', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mealId }),
    });
    void refreshMeals();
  }

  return (
    <div className="space-y-4 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-[#1F2937]">Today&apos;s meals</h1>
          <p className="text-sm text-[#4B6B57]">Choose and vote for your next family meal</p>
        </div>
        <div className="flex gap-2">
          {isAdmin ? <Button type="button">Open Voting</Button> : null}
          {isAdmin ? <Button type="button" variant="secondary">Approve</Button> : null}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`rounded-full px-4 py-2 text-sm font-medium ${activeTab === tab ? 'bg-[#1D6B4E] text-white' : 'bg-white text-[#4B6B57]'}`}
          >
            {tab}
          </button>
        ))}
      </div>

      {loading ? <p className="text-[#4B6B57]">Loading meals…</p> : null}

      {!loading && meals.length === 0 ? (
        <div className="rounded-3xl border border-[#D9E4D9] bg-[#FFF9EE] p-6 text-center">
          <p className="text-[#4B6B57]">No meals planned for {activeTab.toLowerCase()} yet.</p>
          <Button type="button" className="mt-4" onClick={() => void handleSuggest()}>
            Ask Zara to suggest {activeTab.toLowerCase()}
          </Button>
        </div>
      ) : null}

      {!loading && meals.length > 0 ? (
        <div className="space-y-3">
          <p className="text-sm text-[#4B6B57]">{meals.length} meal{meals.length === 1 ? '' : 's'} ready for review</p>
          <MealVoting meals={meals} onVote={handleVote} isAdmin={Boolean(isAdmin)} onApprove={handleApprove} />
        </div>
      ) : null}

      {activeMealId ? <p className="text-sm text-[#1D6B4E]">Your vote was saved.</p> : null}
    </div>
  );
}
