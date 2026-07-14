import { NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabase/server';

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await getSupabaseServerClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;
  const body = await request.json();
  const allowed = ['name', 'email', 'preferences', 'role', 'language'];
  const patch: any = {};
  for (const key of allowed) {
    if (key in body) patch[key] = (body as any)[key];
  }

  if (!Object.keys(patch).length) return NextResponse.json({ error: 'No updatable fields' }, { status: 400 });

  const { data: currentMember } = await supabase.from('members').select('id, house_id, role').eq('user_id', session.user.id).maybeSingle();
  if (!currentMember) return NextResponse.json({ error: 'Member not found' }, { status: 404 });

  // only allow editing own profile or admin editing within same house
  const { data: target } = await supabase.from('members').select('*').eq('id', id).maybeSingle();
  if (!target) return NextResponse.json({ error: 'Target member not found' }, { status: 404 });

  if (currentMember.id !== target.id && currentMember.house_id !== target.house_id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  if (currentMember.id !== target.id && currentMember.role !== 'admin' && currentMember.role !== 'co-admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { error } = await supabase.from('members').update(patch).eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ success: true });
}
