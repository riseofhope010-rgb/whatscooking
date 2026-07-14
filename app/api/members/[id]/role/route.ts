import { NextResponse } from 'next/server';
import { getSupabaseServerClient } from '../../../../../lib/supabase/server';

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await getSupabaseServerClient();
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();
  const { role } = body as { role: string };

  const { data: currentMember } = await supabase.from('members').select('*').eq('user_id', session.user.id).maybeSingle();
  if (!currentMember || (currentMember.role !== 'admin' && currentMember.role !== 'co-admin')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { data: coAdminCountData } = await supabase.from('members').select('id').eq('house_id', currentMember.house_id).eq('role', 'co-admin').limit(10);
  const coAdminCount = coAdminCountData?.length ?? 0;

  if (role === 'co-admin' && coAdminCount >= 2) {
    return NextResponse.json({ error: 'Maximum 2 co-admins allowed' }, { status: 400 });
  }

  const { data, error } = await supabase.from('members').update({ role }).eq('id', id).select('*').single();
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}
