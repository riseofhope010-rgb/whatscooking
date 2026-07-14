import { NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabase/server';

export async function PATCH(request: Request) {
  const supabase = await getSupabaseServerClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { data: currentMember } = await supabase.from('members').select('id').eq('user_id', session.user.id).maybeSingle();
  if (!currentMember) return NextResponse.json({ error: 'Member not found' }, { status: 404 });

  const { error } = await supabase.from('notifications').update({ is_read: true }).eq('member_id', currentMember.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ success: true });
}
