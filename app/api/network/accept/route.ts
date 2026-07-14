import { NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  const supabase = await getSupabaseServerClient();
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const { connectionId } = body as { connectionId: string };

  const { data: currentMember } = await supabase.from('members').select('id, house_id, role').eq('user_id', session.user.id).maybeSingle();
  if (!currentMember || (currentMember.role !== 'admin' && currentMember.role !== 'co-admin')) {
    return NextResponse.json({ error: 'Only admins can manage connections' }, { status: 403 });
  }

  const { data: connection } = await supabase.from('house_connections').select('*').eq('id', connectionId).maybeSingle();
  if (!connection) {
    return NextResponse.json({ error: 'Connection not found' }, { status: 404 });
  }

  if (connection.house_b !== currentMember.house_id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { data: updatedConnection } = await supabase.from('house_connections').update({ status: 'connected' }).eq('id', connectionId).select('*').single();

  const { data: requesterHouse } = await supabase.from('houses').select('name').eq('id', connection.house_a).maybeSingle();
  const { data: theirAdmin } = await supabase.from('members').select('id').eq('house_id', connection.house_a).eq('role', 'admin').maybeSingle();
  if (theirAdmin && requesterHouse) {
    await supabase.from('notifications').insert({
      member_id: theirAdmin.id,
      type: 'network',
      title: 'Connection accepted!',
      message: `${requesterHouse.name} accepted your connection request`,
      language: 'en',
      is_read: false,
    });
  }

  return NextResponse.json({ connection: updatedConnection });
}
