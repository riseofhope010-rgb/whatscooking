import { NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  const supabase = await getSupabaseServerClient();
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const { groupCode } = body as { groupCode: string };

  if (!groupCode) {
    return NextResponse.json({ error: 'Missing group code' }, { status: 400 });
  }

  const { data: currentMember } = await supabase.from('members').select('id').eq('user_id', session.user.id).maybeSingle();
  if (!currentMember) {
    return NextResponse.json({ error: 'Member not found' }, { status: 404 });
  }

  const { data: group } = await supabase.from('groups').select('*').eq('group_code', groupCode).maybeSingle();
  if (!group) {
    return NextResponse.json({ error: 'Group not found' }, { status: 404 });
  }

  const { data: existing } = await supabase.from('group_members').select('id').eq('group_id', group.id).eq('member_id', currentMember.id).maybeSingle();
  if (existing) {
    return NextResponse.json({ error: 'Already a member' }, { status: 409 });
  }

  const { data: membership } = await supabase.from('group_members').insert({ group_id: group.id, member_id: currentMember.id }).select('*').single();
  return NextResponse.json({ group, membership });
}
