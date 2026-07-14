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
  const { houseId, title, description, category, durationType, startDate, endDate } = body as {
    houseId?: string;
    title: string;
    description: string;
    category: 'food' | 'health' | 'fitness' | 'custom';
    durationType: 'daily' | 'weekly' | 'monthly' | 'custom';
    startDate: string;
    endDate?: string;
  };

  if (!houseId || !title || !description || !category || !durationType || !startDate) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  const { data: currentMember } = await supabase.from('members').select('id, house_id, role').eq('user_id', session.user.id).eq('house_id', houseId).maybeSingle();
  if (!currentMember) {
    return NextResponse.json({ error: 'Member not found' }, { status: 404 });
  }

  const { data: challenge, error } = await supabase.from('challenges').insert({
    house_id: houseId,
    group_id: null,
    created_by: currentMember.id,
    title,
    description,
    category,
    duration_type: durationType,
    start_date: startDate,
    end_date: endDate ?? startDate,
    status: 'active',
    is_group_challenge: false,
  }).select('*').single();

  if (error || !challenge) {
    return NextResponse.json({ error: error?.message ?? 'Unable to create challenge' }, { status: 500 });
  }

  await supabase.from('challenge_participants').insert({
    challenge_id: challenge.id,
    member_id: currentMember.id,
    score: 0,
    streak: 0,
    completed_days: 0,
  });

  const { data: houseMembers } = await supabase.from('members').select('id').eq('house_id', houseId);
  if (houseMembers?.length) {
    await supabase.from('notifications').insert(houseMembers.map((member) => ({
      member_id: member.id,
      type: 'challenge',
      title: `New challenge: ${title}`,
      message: 'Join the challenge in the app',
      language: 'en',
      is_read: false,
    })));
  }

  return NextResponse.json({ challenge });
}
