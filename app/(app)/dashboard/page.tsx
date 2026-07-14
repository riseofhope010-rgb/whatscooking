 'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import NightReportBanner from '@/components/layout/NightReportBanner';
import NightReportModal from '@/components/layout/NightReportModal';
import type { NightReport } from '@/types';
import { MessageCircle, Heart, UtensilsCrossed, CalendarDays, Trophy, Droplets } from 'lucide-react';
import { getSupabaseBrowserClient } from '../../../lib/supabase/client';

interface MealStatusCard {
  title: string;
  name: string;
  status: string;
}

export default function DashboardPage() {
  const [memberName, setMemberName] = useState('there');
  const [aiName, setAiName] = useState('Zara');
  const [mealStatuses, setMealStatuses] = useState<MealStatusCard[]>([
    { title: 'Breakfast', name: 'Not suggested yet', status: 'draft' },
    { title: 'Lunch', name: 'Not suggested yet', status: 'draft' },
    { title: 'Dinner', name: 'Not suggested yet', status: 'draft' },
  ]);
  const [challengeTitle, setChallengeTitle] = useState('No active challenges — start one!');
  const [waterCount, setWaterCount] = useState(0);
  const [pendingReport, setPendingReport] = useState<NightReport | null>(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  useEffect(() => {
    const load = async () => {
      const supabase = getSupabaseBrowserClient();
      const { data: { user } } = await supabase.auth.getUser();
      const { data: memberData } = await supabase.from('members').select('*').eq('user_id', user?.id).maybeSingle();
      const { data: houseData } = await supabase.from('houses').select('*').eq('id', memberData?.house_id).maybeSingle();
      const { data: mealsData } = await supabase.from('meals').select('*').eq('house_id', memberData?.house_id).order('planned_date', { ascending: true }).limit(3);
      const { data: challengeData } = await supabase.from('challenges').select('*').eq('house_id', memberData?.house_id).eq('status', 'active').order('created_at', { ascending: false }).limit(1).maybeSingle();

      if (memberData) {
        setMemberName(memberData.name ?? 'there');
      }
      if (houseData) {
        setAiName(houseData.ai_name ?? 'Zara');
      }
      if (mealsData) {
        const nextMealStatuses = [
          { title: 'Breakfast', name: mealsData[0]?.name ?? 'Not suggested yet', status: mealsData[0]?.status ?? 'draft' },
          { title: 'Lunch', name: mealsData[1]?.name ?? 'Not suggested yet', status: mealsData[1]?.status ?? 'draft' },
          { title: 'Dinner', name: mealsData[2]?.name ?? 'Not suggested yet', status: mealsData[2]?.status ?? 'draft' },
        ];
        setMealStatuses(nextMealStatuses);
      }
      if (challengeData) {
        setChallengeTitle(challengeData.title ?? 'No active challenges — start one!');
      }
    };

    void load();
  }, []);

  useEffect(() => {
    const checkPending = async () => {
      try {
        const supabase = getSupabaseBrowserClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        const { data: memberData } = await supabase.from('members').select('*').eq('user_id', user?.id).maybeSingle();
        if (!memberData) return;
        const { data: reports } = await supabase.from('night_reports').select('*').eq('house_id', memberData.house_id).eq('status', 'pending').order('created_at', { ascending: false }).limit(1);
        if (reports && reports.length) {
          setPendingReport(reports[0] as NightReport);
        }
      } catch (e) {
        // ignore
      }
    };

    void checkPending();
  }, []);

  const handleWater = async () => {
    setWaterCount((value) => value + 1);
    try {
      await fetch('/api/health/water', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ glasses: waterCount + 1 }),
      });
    } catch {
      // no-op
    }
  };

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="space-y-6">
      <section className="rounded-[28px] border border-[#E7DCCB] bg-white p-6 shadow-sm sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-[#1D6B4E]">Today</p>
        <h1 className="mt-2 font-[family-name:var(--font-fraunces)] text-3xl text-[#1A1A1A]">
          {greeting()}, {memberName}! {aiName} has a question for you 🍽️
        </h1>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        {mealStatuses.map((meal) => (
          <Link key={meal.title} href="/meals/today" className="rounded-[24px] border border-[#E7DCCB] bg-white p-5 shadow-sm transition hover:-translate-y-0.5">
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold text-[#1A1A1A]">{meal.title}</div>
              <div className="rounded-full bg-[#F3FBF7] px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#1D6B4E]">
                {meal.status}
              </div>
            </div>
            <div className="mt-3 text-sm text-[#6B7280]">{meal.name}</div>
          </Link>
        ))}
      </section>

      {!bannerDismissed && pendingReport ? (
        <div>
          <NightReportBanner reportId={pendingReport.id} aiName={aiName} itemCount={pendingReport.detected_updates.length} onDismiss={() => setBannerDismissed(true)} onReview={() => setShowReportModal(true)} />
          {showReportModal && pendingReport ? (
            <NightReportModal report={pendingReport} aiName={aiName} onClose={() => setShowReportModal(false)} onComplete={() => { setShowReportModal(false); setPendingReport(null); }} />
          ) : null}
        </div>
      ) : null}

      <section className="rounded-[24px] border border-[#E7DCCB] bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-semibold uppercase tracking-[0.25em] text-[#1D6B4E]">Challenge</div>
            <div className="mt-2 font-semibold text-[#1A1A1A]">{challengeTitle}</div>
          </div>
          <Trophy className="h-6 w-6 text-[#E8970A]" />
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#F3FBF7]">
          <div className="h-full w-2/3 rounded-full bg-[#1D6B4E]" />
        </div>
      </section>

      <section className="rounded-[24px] border border-[#E7DCCB] bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-semibold uppercase tracking-[0.25em] text-[#1D6B4E]">Water</div>
            <div className="mt-2 text-sm text-[#6B7280]">Tap to track your daily goal.</div>
          </div>
          <div className="flex gap-2">
            {Array.from({ length: 3 }).map((_, index) => (
              <button key={index} type="button" onClick={handleWater} className={`rounded-full p-2 ${index < waterCount ? 'bg-[#F3FBF7] text-[#1D6B4E]' : 'bg-[#F7F7F7] text-[#D0D0D0]'}`}>
                <Droplets className="h-5 w-5" />
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <Link href="/chat" className="rounded-[24px] border border-[#E7DCCB] bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <MessageCircle className="h-5 w-5 text-[#1D6B4E]" />
            <div className="font-semibold text-[#1A1A1A]">Ask Zara</div>
          </div>
        </Link>
        <Link href="/meals/today" className="rounded-[24px] border border-[#E7DCCB] bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <UtensilsCrossed className="h-5 w-5 text-[#1D6B4E]" />
            <div className="font-semibold text-[#1A1A1A]">Today&apos;s Meals</div>
          </div>
        </Link>
        <Link href="/meals/planner" className="rounded-[24px] border border-[#E7DCCB] bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <CalendarDays className="h-5 w-5 text-[#1D6B4E]" />
            <div className="font-semibold text-[#1A1A1A]">Plan This Week</div>
          </div>
        </Link>
        <Link href="/health" className="rounded-[24px] border border-[#E7DCCB] bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <Heart className="h-5 w-5 text-[#1D6B4E]" />
            <div className="font-semibold text-[#1A1A1A]">Health Report</div>
          </div>
        </Link>
      </section>
    </div>
  );
}
