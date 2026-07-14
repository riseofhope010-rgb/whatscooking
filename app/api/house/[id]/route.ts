import { NextResponse } from 'next/server';
import { getSupabaseServerClient } from '../../../../lib/supabase/server';

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await getSupabaseServerClient();
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();
  const { data: currentMember } = await supabase.from('members').select('*').eq('user_id', session.user.id).maybeSingle();
  if (!currentMember || (currentMember.role !== 'admin' && currentMember.role !== 'co-admin')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { data, error } = await supabase.from('houses').update(body).eq('id', id).select('*').single();
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await getSupabaseServerClient();
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();
  const { data: houseData } = await supabase.from('houses').select('*').eq('id', id).maybeSingle();
  if (!houseData) {
    return NextResponse.json({ error: 'House not found' }, { status: 404 });
  }

  const { data: currentMember } = await supabase.from('members').select('*').eq('user_id', session.user.id).maybeSingle();
  if (!currentMember || (currentMember.role !== 'admin' && currentMember.role !== 'co-admin')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  if (body.confirmName !== houseData.name) {
    return NextResponse.json({ error: 'House name confirmation required' }, { status: 400 });
  }

  await supabase.from('members').delete().eq('house_id', id);
  await supabase.from('meals').delete().eq('house_id', id);
  await supabase.from('challenges').delete().eq('house_id', id);
  await supabase.from('notifications').delete().eq('member_id', currentMember.id);
  await supabase.from('houses').delete().eq('id', id);

  return NextResponse.json({ success: true });
}
