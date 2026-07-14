'use client';

import { Button } from '@/components/ui/Button';
import type { Meal } from '@/types';

export function MealCard({
  meal,
  onCook,
  onSkip,
  showVoting = false,
}: {
  meal: Meal & { matchingMembers?: number };
  onCook: (id: string) => void;
  onSkip: (id: string) => void;
  showVoting?: boolean;
}) {
  return (
    <div className="rounded-3xl border border-[#D9E4D9] bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-[#1F2937]">{meal.name}</h3>
          <p className="mt-1 text-sm text-[#4B6B57]">{meal.cuisine}</p>
        </div>
        <div className="rounded-full border border-[#D9E4D9] bg-[#FFF9EE] px-3 py-1 text-sm text-[#1D6B4E]">
          {meal.meal_type}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-[#4B6B57]">
        <span>🔥 {meal.calories_per_serving}cal</span>
        <span>⏱️ {meal.cook_time_minutes}min</span>
      </div>

      {typeof meal.matchingMembers === 'number' && meal.matchingMembers > 0 ? (
        <p className="mt-2 text-sm font-medium text-[#1D6B4E]">
          {meal.matchingMembers} members will love this
        </p>
      ) : null}

      {showVoting ? (
        <div className="mt-4">
          <p className="mb-2 text-sm font-medium text-[#4B6B57]">Rate this meal</p>
          <div className="flex gap-2">
            <Button type="button" onClick={() => onCook(meal.id)}>
              Cook This 🍳
            </Button>
            <Button type="button" variant="secondary" onClick={() => onSkip(meal.id)}>
              Skip
            </Button>
          </div>
        </div>
      ) : (
        <div className="mt-4 flex gap-2">
          <Button type="button" onClick={() => onCook(meal.id)}>
            Cook This 🍳
          </Button>
          <Button type="button" variant="secondary" onClick={() => onSkip(meal.id)}>
            Skip
          </Button>
        </div>
      )}
    </div>
  );
}
