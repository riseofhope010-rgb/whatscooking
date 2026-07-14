import { NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  const supabase = await getSupabaseServerClient();
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const { memberId, type, title } = body as { memberId: string; type: string; title: string };

  if (!memberId || !type || !title) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  const { data: existing } = await supabase.from('achievements').select('id').eq('member_id', memberId).eq('type', type).maybeSingle();
  if (existing) {
    return NextResponse.json({ alreadyAwarded: true });
  }

  const { data: achievement, error } = await supabase.from('achievements').insert({
    member_id: memberId,
    type,
    title,
    earned_at: new Date().toISOString(),
  }).select('*').single();

  if (error || !achievement) {
    return NextResponse.json({ error: error?.message ?? 'Unable to award achievement' }, { status: 500 });
  }

  await supabase.from('notifications').insert({
    member_id: memberId,
    type: 'achievement',
    title: 'Achievement unlocked! 🏆',
    message: title,
    language: 'en',
    is_read: false,
  });

  return NextResponse.json({ achievement });
}
