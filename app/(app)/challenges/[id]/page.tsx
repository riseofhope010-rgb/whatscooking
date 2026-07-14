'use client';

import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { useHouse } from '@/hooks/useHouse';
import Badge from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Leaderboard } from '@/components/challenges/Leaderboard';
import type { Challenge, Member } from '@/types';

interface ChallengeParticipantWithMember {
  rank: number;
  memberName: string;
  score: number;
  streak: number;
  completedDays: number;
}

export default function ChallengeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { currentMember } = useHouse();
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [participants, setParticipants] = useState<ChallengeParticipantWithMember[]>([]);
  const [memberMap, setMemberMap] = useState<Record<string, Member>>({});
  const [loading, setLoading] = useState(true);
  const [checkedInToday, setCheckedInToday] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const load = async () => {
      const supabase = getSupabaseBrowserClient();
      const { data: challengeData } = await supabase.from('challenges').select('*').eq('id', id).maybeSingle();
      const { data: participantRows } = await supabase.from('challenge_participants').select('*').eq('challenge_id', id).order('score', { ascending: false });
      const memberIds = Array.from(new Set((participantRows ?? []).map((row) => row.member_id).filter(Boolean)));
      const { data: memberRows } = memberIds.length ? await supabase.from('members').select('*').in('id', memberIds) : { data: [] };

      const memberLookup = Object.fromEntries(((memberRows as Member[] | null) ?? []).map((member) => [member.id, member]));
      const normalized = (participantRows ?? []).map((row, index) => ({
        rank: index + 1,
        memberName: memberLookup[row.member_id]?.name ?? 'Member',
        score: Number(row.score ?? 0),
        streak: Number(row.streak ?? 0),
        completedDays: Number(row.completed_days ?? 0),
      }));

      setChallenge(challengeData as Challenge | null);
      setParticipants(normalized);
      setMemberMap(memberLookup);
      setLoading(false);
    };

    void load();
  }, [id]);

  const daysRemaining = useMemo(() => {
    if (!challenge?.end_date) return 0;
    const today = new Date();
    const endDate = new Date(challenge.end_date);
    return Math.max(Math.ceil((endDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)), 0);
  }, [challenge?.end_date]);

  const handleCheckIn = async (completed: boolean) => {
    if (!currentMember?.id || !challenge?.id) return;

    const response = await fetch('/api/challenges/checkin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ challengeId: challenge.id, memberId: currentMember.id, completed }),
    });

    if (response.ok) {
      setCheckedInToday(true);
      setMessage(completed ? 'Nice work — your progress is updated.' : 'Thanks for being honest. You can try again tomorrow.');
      const supabase = getSupabaseBrowserClient();
      const { data: participantRows } = await supabase.from('challenge_participants').select('*').eq('challenge_id', challenge.id).order('score', { ascending: false });
      const memberIds = Array.from(new Set((participantRows ?? []).map((row) => row.member_id).filter(Boolean)));
      const { data: memberRows } = memberIds.length ? await supabase.from('members').select('*').in('id', memberIds) : { data: [] };
      const memberLookup = Object.fromEntries(((memberRows as Member[] | null) ?? []).map((member) => [member.id, member]));
      const normalized = (participantRows ?? []).map((row, index) => ({
        rank: index + 1,
        memberName: memberLookup[row.member_id]?.name ?? 'Member',
        score: Number(row.score ?? 0),
        streak: Number(row.streak ?? 0),
        completedDays: Number(row.completed_days ?? 0),
      }));
      setParticipants(normalized);
    }
  };

  const categoryMessage = useMemo(() => {
    if (!challenge?.category) return 'Challenges make champions. You\'ve got this! ⭐';
    if (challenge.category === 'food') return 'Every meal choice matters. You\'re building great habits! 🍽️';
    if (challenge.category === 'health') return 'Your health is your wealth. Keep showing up! 💪';
    if (challenge.category === 'fitness') return 'One day at a time. Your future self will thank you! 🏃';
    return 'Challenges make champions. You\'ve got this! ⭐';
  }, [challenge?.category]);

  if (loading) {
    return <div className="p-6 text-sm text-[#4B6B57]">Loading challenge...</div>;
  }

  return (
    <div className="space-y-4 p-4 sm:p-6">
      <Card>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="text-sm font-semibold uppercase tracking-[0.2em] text-[#1D6B4E]">{challenge?.category ?? 'custom'}</div>
            <h1 className="mt-2 text-2xl font-semibold text-[#1A1A1A]">{challenge?.title}</h1>
            <p className="mt-2 text-sm text-[#6B7280]">{challenge?.description}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge variant="adult">{challenge?.duration_type}</Badge>
            <Badge variant="pending">{daysRemaining} days left</Badge>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <Leaderboard participants={participants} />
        <Card>
          <h2 className="text-lg font-semibold text-[#1A1A1A]">My check-in</h2>
          <p className="mt-2 text-sm text-[#4B6B57]">Did you complete today&apos;s challenge?</p>
          {checkedInToday ? <p className="mt-3 rounded-xl bg-[#F3FBF7] p-3 text-sm text-[#1D6B4E]">Already checked in today.</p> : null}
          {message ? <p className="mt-3 text-sm text-[#1D6B4E]">{message}</p> : null}
          <div className="mt-4 flex gap-2">
            <Button type="button" onClick={() => void handleCheckIn(true)}>✓ Yes!</Button>
            <Button type="button" variant="secondary" onClick={() => void handleCheckIn(false)}>✗ Not today</Button>
          </div>
          <div className="mt-4 rounded-2xl bg-[#FFF9EE] p-3 text-sm text-[#4B6B57]">{categoryMessage}</div>
        </Card>
      </div>
    </div>
  );
}
