'use client';

import { useMemo, useState } from 'react';
import { StarRating } from '@/components/ui/StarRating';
import { Button } from '@/components/ui/Button';
import type { Meal } from '@/types';

export function MealVoting({
  meals,
  onVote,
  isAdmin,
  onApprove,
}: {
  meals: Meal[];
  onVote: (mealId: string, rating: number) => void;
  isAdmin: boolean;
  onApprove: (mealId: string) => void;
}) {
  const [ratings, setRatings] = useState<Record<string, number>>({});

  const sortedMeals = useMemo(() => meals.slice().sort((a, b) => a.name.localeCompare(b.name)), [meals]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        {sortedMeals.map((meal) => (
          <div key={meal.id} className="min-w-[240px] flex-1 rounded-3xl border border-[#D9E4D9] bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h4 className="font-semibold text-[#1F2937]">{meal.name}</h4>
                <p className="text-sm text-[#4B6B57]">{meal.cuisine}</p>
              </div>
              {meal.status === 'voted' ? <span className="rounded-full bg-[#1D6B4E] px-2 py-1 text-xs text-white">🏆 Winner</span> : null}
            </div>
            <div className="mt-3">
              <StarRating value={ratings[meal.id] ?? 5} onChange={(value) => setRatings((current) => ({ ...current, [meal.id]: value }))} />
            </div>
            <div className="mt-3 flex gap-2">
              <Button type="button" onClick={() => onVote(meal.id, ratings[meal.id] ?? 5)}>
                Submit Vote
              </Button>
              {isAdmin ? (
                <Button type="button" variant="secondary" onClick={() => onApprove(meal.id)}>
                  Approve
                </Button>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
