import { NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  const supabase = await getSupabaseServerClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const mealId = body?.mealId;
  const memberId = body?.memberId;
  const rating = Number(body?.rating ?? 0);

  if (!mealId || !memberId) {
    return NextResponse.json({ error: 'Missing meal or member' }, { status: 400 });
  }

  const { data: sessionMemberData } = await supabase
    .from('members')
    .select('id, house_id')
    .eq('user_id', session.user.id)
    .single();

  if (!sessionMemberData) {
    return NextResponse.json({ error: 'Member not found for this session' }, { status: 404 });
  }

  const { data: targetMemberData } = await supabase
    .from('members')
    .select('id, house_id, role, is_admin')
    .eq('id', memberId)
    .single();

  if (!targetMemberData || targetMemberData.id !== sessionMemberData.id) {
    return NextResponse.json({ error: 'Member does not belong to your house' }, { status: 403 });
  }

  const { error: voteError } = await supabase.from('votes').upsert(
    {
      meal_id: mealId,
      member_id: memberId,
      rating,
    },
    { onConflict: 'meal_id,member_id' },
  );

  if (voteError) {
    return NextResponse.json({ error: voteError.message }, { status: 500 });
  }

  const { data: votesData } = await supabase
    .from('votes')
    .select('id, rating, member_id')
    .eq('meal_id', mealId);

  const { data: allMembersData } = await supabase
    .from('members')
    .select('id, role')
    .eq('house_id', sessionMemberData.house_id);

  const eligibleVoters = (allMembersData ?? []).filter((member) => member.role !== 'child');

  const allVoted = eligibleVoters.length > 0 && votesData?.length === eligibleVoters.length;

  let winnerId: string | undefined;
  if (allVoted) {
    winnerId = mealId;
    await supabase.from('meals').update({ status: 'voted' }).eq('id', mealId);
  }

  return NextResponse.json({ success: true, allVoted, winnerId });
}
