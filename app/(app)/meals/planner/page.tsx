'use client';

import { useEffect, useMemo, useState } from 'react';
import { useHouse } from '@/hooks/useHouse';
import { Button } from '@/components/ui/Button';
import type { MealPlan } from '@/types';

const TABS = ['Daily', 'Weekly', 'Monthly'] as const;
type PlannerTab = (typeof TABS)[number];

function getWeekDates(referenceDate: Date) {
  const date = new Date(referenceDate);
  const day = date.getDay();
  const diff = date.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(date.setDate(diff));
  return Array.from({ length: 7 }, (_, index) => {
    const dayDate = new Date(monday);
    dayDate.setDate(monday.getDate() + index);
    return dayDate;
  });
}

export default function PlannerPage() {
  const { house, currentMember } = useHouse();
  const [activeTab, setActiveTab] = useState<PlannerTab>('Weekly');
  const [plan, setPlan] = useState<MealPlan | null>(null);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [currentDate] = useState(() => new Date());

  const isAdmin = Boolean(currentMember && 'is_admin' in currentMember ? currentMember.is_admin : false);
  const weekDates = useMemo(() => getWeekDates(currentDate), [currentDate]);

  useEffect(() => {
    let isActive = true;

    const run = async () => {
      if (!house?.id) return;
      setLoading(true);
      const response = await fetch(`/api/planner?houseId=${house.id}`);
      const payload = await response.json();
      if (!isActive) return;
      setPlan(payload.plan ?? null);
      setLoading(false);
    };

    void run();

    return () => {
      isActive = false;
    };
  }, [house?.id]);

  const handleGenerate = async () => {
    if (!house?.id) return;
    setGenerating(true);
    const response = await fetch('/api/planner/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ houseId: house.id, planType: 'weekly', startDate: currentDate.toISOString().slice(0, 10) }),
    });
    if (response.ok) {
      const responsePayload = await response.json();
      if (responsePayload.planId) {
        const refreshResponse = await fetch(`/api/planner?houseId=${house.id}`);
        const refreshPayload = await refreshResponse.json();
        setPlan(refreshPayload.plan ?? null);
      }
    }
    setGenerating(false);
  };

  const handleApprove = async () => {
    if (!plan?.id || !house?.id) return;
    await fetch('/api/planner/approve', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ planId: plan.id }),
    });
    const refreshResponse = await fetch(`/api/planner?houseId=${house.id}`);
    const refreshPayload = await refreshResponse.json();
    setPlan(refreshPayload.plan ?? null);
  };

  return (
    <div className="space-y-4 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-[#1F2937]">Meal planner</h1>
          <p className="text-sm text-[#4B6B57]">Plan the week, review meals, and stay on budget</p>
        </div>
        {isAdmin ? (
          <div className="flex gap-2">
            <Button type="button" onClick={() => void handleGenerate()} disabled={generating}>{generating ? 'Generating...' : 'Generate AI Plan'}</Button>
            {plan?.status === 'draft' ? <Button type="button" variant="secondary" onClick={() => void handleApprove()}>Approve Plan</Button> : null}
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <button key={tab} type="button" onClick={() => setActiveTab(tab)} className={`rounded-full px-4 py-2 text-sm ${activeTab === tab ? 'bg-[#1D6B4E] text-white' : 'bg-white text-[#4B6B57]'}`}>
            {tab}
          </button>
        ))}
      </div>

      {plan ? (
        <div className="rounded-3xl border border-[#D9E4D9] bg-[#FFF9EE] p-4 shadow-sm">
          <p className="text-sm text-[#4B6B57]">Budget: {plan.budget_spent ?? 0}/{plan.budget_allocated ?? 0}</p>
          <div className="mt-2 h-2.5 w-full rounded-full bg-[#E5E7EB]">
            <div className="h-2.5 rounded-full bg-[#1D6B4E]" style={{ width: `${Math.min(((plan.budget_spent ?? 0) / (plan.budget_allocated ?? 1)) * 100, 100)}%` }} />
          </div>
        </div>
      ) : null}

      {activeTab === 'Weekly' ? (
        <div className="overflow-x-auto rounded-3xl border border-[#D9E4D9] bg-white p-4 shadow-sm">
          <div className="grid min-w-[760px] grid-cols-[120px_repeat(7,minmax(80px,1fr))] gap-2">
            <div className="text-sm font-semibold text-[#1F2937]">Meal</div>
            {weekDates.map((day) => (
              <div key={day.toISOString()} className="text-center text-sm font-semibold text-[#4B6B57]">{day.toLocaleDateString('en', { weekday: 'short' })}</div>
            ))}
            {['Breakfast', 'Lunch', 'Dinner', 'Snack'].map((row) => (
              <>
                <div key={`${row}-label`} className="py-2 text-sm font-medium text-[#1F2937]">{row}</div>
                {weekDates.map((day) => {
                  const days = Array.isArray(plan?.plan_data?.days) ? (plan?.plan_data?.days as Array<Record<string, string>>) : [];
                  const cellValue = days.find((entry) => entry.date === day.toISOString().slice(0, 10))?.[row.toLowerCase()] ?? '';
                  const statusClass = plan?.status === 'approved' ? 'bg-green-50' : plan?.status === 'draft' ? 'bg-gray-50' : 'bg-blue-50';
                  return (
                    <div key={`${day.toISOString()}-${row}`} className={`min-h-[72px] rounded-2xl border border-[#D9E4D9] p-2 text-xs ${statusClass}`}>
                      {cellValue ? <p className="text-[#1F2937]">{cellValue}</p> : <button type="button" className="text-[#1D6B4E]">+</button>}
                    </div>
                  );
                })}
              </>
            ))}
          </div>
        </div>
      ) : null}

      {activeTab === 'Daily' ? (
        <div className="grid gap-3 md:grid-cols-2">
          {['breakfast', 'lunch', 'dinner', 'snack'].map((slot) => (
            <div key={slot} className="rounded-3xl border border-[#D9E4D9] bg-white p-4 shadow-sm">
              <p className="text-sm font-semibold text-[#1F2937]">{slot[0].toUpperCase() + slot.slice(1)}</p>
              <p className="mt-2 text-sm text-[#4B6B57]">Not planned yet</p>
              <Button type="button" variant="secondary" className="mt-3">Open /meals/today</Button>
            </div>
          ))}
        </div>
      ) : null}

      {activeTab === 'Monthly' ? (
        <div className="rounded-3xl border border-[#D9E4D9] bg-white p-4 shadow-sm">
          <div className="grid grid-cols-7 gap-2">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
              <div key={day} className="text-center text-sm font-semibold text-[#4B6B57]">{day}</div>
            ))}
            {Array.from({ length: 35 }, (_, index) => (
              <div key={index} className="flex h-16 items-start justify-between rounded-2xl border border-[#D9E4D9] bg-[#FFF9EE] p-2 text-sm">
                <span>{index + 1}</span>
                {index % 4 === 0 ? <span className="h-2 w-2 rounded-full bg-[#1D6B4E]" /> : null}
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {loading ? <p className="text-sm text-[#4B6B57]">Loading planner...</p> : null}
    </div>
  );
}
