import { NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  const supabase = await getSupabaseServerClient();
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const { challengeId, memberId, completed } = body as { challengeId: string; memberId: string; completed: boolean };

  if (!challengeId || !memberId) {
    return NextResponse.json({ error: 'Missing challenge or member' }, { status: 400 });
  }

  const { data: challenge } = await supabase.from('challenges').select('id, start_date, end_date').eq('id', challengeId).maybeSingle();
  const { data: participant } = await supabase.from('challenge_participants').select('*').eq('challenge_id', challengeId).eq('member_id', memberId).maybeSingle();

  if (!challenge || !participant) {
    return NextResponse.json({ error: 'Participant not found' }, { status: 404 });
  }

  const start = new Date(challenge.start_date);
  const end = new Date(challenge.end_date);
  const totalDays = Math.max(Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1, 1);

  let nextCompletedDays = Number(participant.completed_days ?? 0);
  let nextStreak = Number(participant.streak ?? 0);
  let score = Number(participant.score ?? 0);

  if (completed) {
    nextCompletedDays += 1;
    nextStreak += 1;
  } else {
    nextStreak = 0;
  }

  score = Math.round((nextCompletedDays / totalDays) * 10 * 10) / 10;

  const { data: updatedParticipant, error } = await supabase.from('challenge_participants').update({
    completed_days: nextCompletedDays,
    streak: nextStreak,
    score,
  }).eq('challenge_id', challengeId).eq('member_id', memberId).select('*').single();

  if (error || !updatedParticipant) {
    return NextResponse.json({ error: error?.message ?? 'Unable to update check-in' }, { status: 500 });
  }

  if (score >= 10) {
    await fetch(`${process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'}/api/achievements/award`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ memberId, type: 'challenge_complete', title: 'Challenge complete! 🎉' }),
    });
  }

  return NextResponse.json({ participant: updatedParticipant });
}
