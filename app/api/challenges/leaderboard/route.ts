import { NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  const supabase = await getSupabaseServerClient();
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const challengeId = searchParams.get('challengeId');

  if (!challengeId) {
    return NextResponse.json({ error: 'Missing challengeId' }, { status: 400 });
  }

  const { data: participants } = await supabase.from('challenge_participants').select('*').eq('challenge_id', challengeId).order('score', { ascending: false });
  const memberIds = Array.from(new Set((participants ?? []).map((row) => row.member_id).filter(Boolean)));
  const { data: members } = memberIds.length ? await supabase.from('members').select('id, name').in('id', memberIds) : { data: [] };
  const memberMap = Object.fromEntries(((members as Array<{ id: string; name: string }> | null) ?? []).map((member) => [member.id, member]));

  const leaderboard = (participants ?? []).map((participant, index) => ({
    rank: index + 1,
    memberName: memberMap[participant.member_id]?.name ?? 'Member',
    score: Number(participant.score ?? 0),
    streak: Number(participant.streak ?? 0),
    completedDays: Number(participant.completed_days ?? 0),
  }));

  return NextResponse.json({ leaderboard });
}
