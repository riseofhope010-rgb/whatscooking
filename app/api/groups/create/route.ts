import { NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabase/server';
import { generateHouseCode } from '@/lib/utils/house-code';

export async function POST(request: Request) {
  const supabase = await getSupabaseServerClient();
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const { name, groupType } = body as { name: string; groupType: string };

  if (!name) {
    return NextResponse.json({ error: 'Missing group name' }, { status: 400 });
  }

  const { data: currentMember } = await supabase.from('members').select('id').eq('user_id', session.user.id).maybeSingle();
  if (!currentMember) {
    return NextResponse.json({ error: 'Member not found' }, { status: 404 });
  }

  const groupCode = generateHouseCode(name);
  const { data: group, error } = await supabase.from('groups').insert({
    name,
    group_type: groupType,
    group_code: groupCode,
    admin_ids: [currentMember.id],
  }).select('*').single();

  if (error || !group) {
    return NextResponse.json({ error: error?.message ?? 'Unable to create group' }, { status: 500 });
  }

  await supabase.from('group_members').insert({
    group_id: group.id,
    member_id: currentMember.id,
  });

  return NextResponse.json({ groupId: group.id, groupCode });
}
