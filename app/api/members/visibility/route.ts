import { NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabase/server';

export async function PATCH(request: Request) {
  const supabase = await getSupabaseServerClient();
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const { isPublic } = body as { isPublic: boolean };

  const { data: member } = await supabase.from('members').select('id').eq('user_id', session.user.id).maybeSingle();
  if (!member) {
    return NextResponse.json({ error: 'Member not found' }, { status: 404 });
  }

  const { data: updatedMember, error } = await supabase.from('members').update({ is_public: isPublic }).eq('id', member.id).select('*').single();

  if (error || !updatedMember) {
    return NextResponse.json({ error: error?.message ?? 'Unable to update visibility' }, { status: 500 });
  }

  return NextResponse.json({ member: updatedMember });
}
