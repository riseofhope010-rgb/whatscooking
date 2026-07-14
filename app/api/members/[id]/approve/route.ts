import { NextResponse } from 'next/server';
import { getSupabaseServerClient } from '../../../../../lib/supabase/server';

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await getSupabaseServerClient();
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const { data: currentMember } = await supabase.from('members').select('*').eq('user_id', session.user.id).maybeSingle();
  if (!currentMember || (currentMember.role !== 'admin' && currentMember.role !== 'co-admin')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { data, error } = await supabase.from('members').update({ joined_at: new Date().toISOString() }).eq('id', id).select('*').single();
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await supabase.from('notifications').insert({
    member_id: data.id,
    type: 'member_approved',
    title: 'You were approved',
    message: 'Your request to join the house was approved.',
    language: 'en',
    is_read: false,
  });

  return NextResponse.json(data);
}
