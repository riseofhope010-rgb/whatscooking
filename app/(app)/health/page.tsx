'use client';

import { useEffect, useMemo, useState } from 'react';
import { useHouse } from '@/hooks/useHouse';
import { CalorieRing } from '@/components/health/CalorieRing';
import { NutritionBar } from '@/components/health/NutritionBar';
import { WaterTracker } from '@/components/health/WaterTracker';
import { Button } from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import type { Member } from '@/types';

interface HealthLogRecord {
  id?: string;
  calories_consumed: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  fibre_g: number;
  water_ml: number;
  meals_logged: Array<{ name: string; calories: number }>;
}

export default function HealthPage() {
  const { house, currentMember, members } = useHouse();
  const [selectedMemberId, setSelectedMemberId] = useState<string>('');
  const [healthLog, setHealthLog] = useState<HealthLogRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [showLogModal, setShowLogModal] = useState(false);
  const [mealName, setMealName] = useState('');
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fat, setFat] = useState('');
  const [fibre, setFibre] = useState('');
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [report, setReport] = useState<{ totalCalories: number; avgCalories: number; totalProtein: number; avgWater: number; goalHitDays: number; period?: string } | null>(null);
  const [reportLoading, setReportLoading] = useState(false);

  const isAdmin = Boolean(currentMember && 'is_admin' in currentMember ? currentMember.is_admin : false);
  const memberList = useMemo(() => {
    if (!currentMember) {
      return [] as Member[];
    }

    return (isAdmin ? members : [currentMember]) as Member[];
  }, [currentMember, isAdmin, members]);

  const effectiveSelectedMemberId = selectedMemberId || memberList[0]?.id || currentMember?.id || '';
  const activeMember = useMemo(() => {
    return memberList.find((member) => member.id === effectiveSelectedMemberId) ?? memberList[0] ?? currentMember ?? null;
  }, [currentMember, effectiveSelectedMemberId, memberList]);

  useEffect(() => {
    if (!effectiveSelectedMemberId) {
      return;
    }

    const loadHealth = async () => {
      setLoading(true);
      const response = await fetch(`/api/health?memberId=${effectiveSelectedMemberId}`);
      const payload = await response.json();
      setHealthLog(payload.healthLog ?? {
        calories_consumed: 0,
        protein_g: 0,
        carbs_g: 0,
        fat_g: 0,
        fibre_g: 0,
        water_ml: 0,
        meals_logged: [],
      });
      setLoading(false);
    };

    void loadHealth();
  }, [effectiveSelectedMemberId]);

  useEffect(() => {
    if (!effectiveSelectedMemberId) {
      return;
    }

    const loadReport = async () => {
      setReportLoading(true);
      const response = await fetch(`/api/health/report?memberId=${effectiveSelectedMemberId}&period=${period}&houseId=${house?.id ?? ''}`);
      const payload = await response.json();
      setReport(payload);
      setReportLoading(false);
    };

    void loadReport();
  }, [effectiveSelectedMemberId, house?.id, period]);

  const handleMemberChange = (memberId: string) => {
    setSelectedMemberId(memberId);
  };

  const handleLogMeal = async () => {
    if (!activeMember?.id) {
      return;
    }

    await fetch('/api/health/log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        memberId: activeMember.id,
        mealName,
        calories: Number(calories || 0),
        protein: Number(protein || 0),
        carbs: Number(carbs || 0),
        fat: Number(fat || 0),
        fibre: Number(fibre || 0),
      }),
    });

    setMealName('');
    setCalories('');
    setProtein('');
    setCarbs('');
    setFat('');
    setFibre('');
    setShowLogModal(false);
    const response = await fetch(`/api/health?memberId=${activeMember.id}`);
    const payload = await response.json();
    setHealthLog(payload.healthLog ?? {
      calories_consumed: 0,
      protein_g: 0,
      carbs_g: 0,
      fat_g: 0,
      fibre_g: 0,
      water_ml: 0,
      meals_logged: [],
    });
  };

  const handleWaterUpdate = async (glasses: number) => {
    if (!activeMember?.id) {
      return;
    }

    await fetch('/api/health/water', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ memberId: activeMember.id, glasses }),
    });

    const response = await fetch(`/api/health?memberId=${activeMember.id}`);
    const payload = await response.json();
    setHealthLog(payload.healthLog ?? {
      calories_consumed: 0,
      protein_g: 0,
      carbs_g: 0,
      fat_g: 0,
      fibre_g: 0,
      water_ml: 0,
      meals_logged: [],
    });
  };

  const currentGoal = activeMember?.calorie_goal || 2000;
  const currentWaterGoal = activeMember?.water_goal_ml || 2000;
  const glasses = Math.round((healthLog?.water_ml ?? 0) / 250);
  const goalGlasses = Math.round(currentWaterGoal / 250);

  const nudge = useMemo(() => {
    const hour = new Date().getHours();
    if ((healthLog?.calories_consumed ?? 0) < currentGoal * 0.5 && hour >= 14) {
      return 'You\'re low on calories today. Consider a healthy snack!';
    }
    if ((healthLog?.protein_g ?? 0) < 0.3 * 50) {
      return 'You\'re running low on protein. Tonight\'s dinner should include chicken, fish, or lentils.';
    }
    if ((healthLog?.water_ml ?? 0) < 1000 && hour >= 12) {
      return `Only ${glasses} glasses of water so far. Try 2 more before dinner!`;
    }
    return `You\'re on track today, ${activeMember?.name ?? 'friend'}! Keep it up 🎉`;
  }, [activeMember?.name, currentGoal, glasses, healthLog?.calories_consumed, healthLog?.protein_g, healthLog?.water_ml]);

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-[#1F2937]">Health dashboard</h1>
          <p className="text-sm text-[#4B6B57]">Track calories, nutrition, water, and progress</p>
        </div>
      </div>

      <div className="rounded-3xl border border-[#D9E4D9] bg-[#FFF9EE] p-4 shadow-sm">
        {isAdmin ? (
          <select
            value={selectedMemberId}
            onChange={(event) => handleMemberChange(event.target.value)}
            className="w-full rounded-2xl border border-[#D9E4D9] bg-white px-4 py-3 text-sm"
          >
            {memberList.map((member) => (
              <option key={member.id} value={member.id}>
                {member.name}
              </option>
            ))}
          </select>
        ) : (
          <p className="text-sm font-medium text-[#1D6B4E]">{activeMember?.name ?? 'You'}</p>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-3xl border border-[#D9E4D9] bg-white p-4 shadow-sm">
          <div className="flex flex-col items-center gap-4">
            <CalorieRing consumed={healthLog?.calories_consumed ?? 0} goal={currentGoal} />
            <div className="grid w-full gap-3 md:grid-cols-2">
              <NutritionBar label="Protein" current={healthLog?.protein_g ?? 0} goal={50} unit="g" />
              <NutritionBar label="Carbs" current={healthLog?.carbs_g ?? 0} goal={250} unit="g" />
              <NutritionBar label="Fat" current={healthLog?.fat_g ?? 0} goal={70} unit="g" />
              <NutritionBar label="Fibre" current={healthLog?.fibre_g ?? 0} goal={30} unit="g" />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-3xl border border-[#D9E4D9] bg-white p-4 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-[#1F2937]">Meals logged today</h2>
              <Button type="button" onClick={() => setShowLogModal(true)}>Log a Meal</Button>
            </div>
            {loading ? <p className="text-sm text-[#4B6B57]">Loading...</p> : null}
            {!loading && (healthLog?.meals_logged ?? []).length > 0 ? (
              <div className="space-y-2">
                {(healthLog?.meals_logged ?? []).map((meal, index) => (
                  <div key={`${meal.name}-${index}`} className="flex items-center justify-between rounded-2xl bg-[#FFF9EE] px-3 py-2 text-sm text-[#4B6B57]">
                    <span>{meal.name}</span>
                    <span>{meal.calories} cal</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[#4B6B57]">No meals logged yet.</p>
            )}
          </div>

          <div className="rounded-3xl border border-[#D9E4D9] bg-white p-4 shadow-sm">
            <h2 className="mb-3 text-lg font-semibold text-[#1F2937]">Water tracker</h2>
            <WaterTracker glasses={glasses} goalGlasses={goalGlasses} onGlassClick={handleWaterUpdate} />
          </div>

          <div className="rounded-3xl border-l-4 border-[#1D6B4E] bg-white p-4 shadow-sm">
            <p className="text-sm text-[#4B6B57]">Zara nudge</p>
            <p className="mt-1 text-sm font-medium text-[#1F2937]">{nudge}</p>
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-[#D9E4D9] bg-white p-4 shadow-sm">
        <div className="mb-3 flex flex-wrap gap-2">
          {(['daily', 'weekly', 'monthly'] as const).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setPeriod(value)}
              className={`rounded-full px-3 py-1.5 text-sm ${period === value ? 'bg-[#1D6B4E] text-white' : 'bg-[#FFF9EE] text-[#4B6B57]'}`}
            >
              {value[0].toUpperCase() + value.slice(1)}
            </button>
          ))}
        </div>
        {reportLoading ? <p className="text-sm text-[#4B6B57]">Loading reports...</p> : null}
        {report ? (
          <div className="space-y-2 text-sm text-[#4B6B57]">
            <p>Total calories: {report.totalCalories}</p>
            <p>Average calories: {report.avgCalories}</p>
            <p>Total protein: {report.totalProtein}g</p>
            <p>Average water: {report.avgWater}ml/day</p>
            <p>Goal hit days: {report.goalHitDays}</p>
            <Button type="button" className="mt-2" onClick={() => {
              const summary = `Health summary (${period}): calories ${report.totalCalories}, protein ${report.totalProtein}g, water ${report.avgWater}ml/day, goal hit days ${report.goalHitDays}`;
              window.open(`https://wa.me/?text=${encodeURIComponent(summary)}`, '_blank');
            }}>Share via WhatsApp</Button>
          </div>
        ) : null}
      </div>

      <Modal isOpen={showLogModal} onClose={() => setShowLogModal(false)} title="Log a meal">
        <div className="space-y-3">
          <Input label="Meal name" value={mealName} onChange={(event) => setMealName(event.target.value)} />
          <Input label="Calories" value={calories} onChange={(event) => setCalories(event.target.value)} />
          <Input label="Protein (g)" value={protein} onChange={(event) => setProtein(event.target.value)} />
          <Input label="Carbs (g)" value={carbs} onChange={(event) => setCarbs(event.target.value)} />
          <Input label="Fat (g)" value={fat} onChange={(event) => setFat(event.target.value)} />
          <Input label="Fibre (g)" value={fibre} onChange={(event) => setFibre(event.target.value)} />
          <Button type="button" onClick={() => void handleLogMeal()}>Save meal</Button>
        </div>
      </Modal>
    </div>
  );
}
