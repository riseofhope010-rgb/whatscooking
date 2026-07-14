'use client';

import { useEffect, useMemo, useState } from 'react';
import { useHouse } from '@/hooks/useHouse';
import { Button } from '@/components/ui/Button';
import type { Meal } from '@/types';

function formatGroupLabel(value: string) {
  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  if (value === today) return 'Today';
  if (value === yesterday) return 'Yesterday';
  return value;
}

export default function MealsHistoryPage() {
  const { house } = useHouse();
  const houseId = house?.id ?? '';
  const [meals, setMeals] = useState<Meal[]>([]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void (async () => {
        if (!houseId) {
          return;
        }

        const response = await fetch(`/api/meals?houseId=${houseId}`);
        const payload = await response.json();
        setMeals(payload.meals ?? []);
      })();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [houseId]);

  const groupedMeals = useMemo(() => {
    const groups = new Map<string, Meal[]>();
    meals.forEach((meal) => {
      const key = meal.planned_date ?? 'unknown';
      const existing = groups.get(key) ?? [];
      groups.set(key, [...existing, meal]);
    });
    return Array.from(groups.entries()).sort((a, b) => b[0].localeCompare(a[0]));
  }, [meals]);

  return (
    <div className="space-y-4 p-4 sm:p-6">
      <div>
        <h1 className="text-2xl font-semibold text-[#1F2937]">Meal history</h1>
        <p className="text-sm text-[#4B6B57]">Review past meal suggestions and votes</p>
      </div>

      <div className="space-y-4">
        {groupedMeals.map(([date, dayMeals]) => (
          <div key={date} className="rounded-3xl border border-[#D9E4D9] bg-white p-4 shadow-sm">
            <h2 className="mb-3 text-lg font-semibold text-[#1D6B4E]">{formatGroupLabel(date)}</h2>
            <div className="space-y-2">
              {dayMeals.map((meal) => (
                <div key={meal.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#D9E4D9] bg-[#FFF9EE] p-3">
                  <div>
                    <p className="font-medium text-[#1F2937]">{meal.name}</p>
                    <p className="text-sm text-[#4B6B57]">{meal.meal_type} • {meal.cuisine}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-[#1D6B4E] px-2 py-1 text-xs text-white">{meal.status}</span>
                    <Button type="button" variant="secondary">
                      Suggest Again
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
