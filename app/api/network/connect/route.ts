import { NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  const supabase = await getSupabaseServerClient();
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const { theirHouseCode } = body as { theirHouseCode: string };

  if (!theirHouseCode) {
    return NextResponse.json({ error: 'Missing house code' }, { status: 400 });
  }

  const { data: currentMember } = await supabase.from('members').select('id, house_id, role').eq('user_id', session.user.id).maybeSingle();
  if (!currentMember || (currentMember.role !== 'admin' && currentMember.role !== 'co-admin')) {
    return NextResponse.json({ error: 'Only admins can connect houses' }, { status: 403 });
  }

  const { data: theirHouse } = await supabase.from('houses').select('*').eq('house_code', theirHouseCode).maybeSingle();
  if (!theirHouse) {
    return NextResponse.json({ error: 'House not found' }, { status: 404 });
  }

  if (theirHouse.id === currentMember.house_id) {
    return NextResponse.json({ error: 'Cannot connect to your own house' }, { status: 400 });
  }

  const { data: existing } = await supabase.from('house_connections').select('*').or(`and(house_a.eq.${currentMember.house_id},house_b.eq.${theirHouse.id}),and(house_a.eq.${theirHouse.id},house_b.eq.${currentMember.house_id})`).maybeSingle();
  if (existing) {
    return NextResponse.json({ error: 'Connection already exists' }, { status: 409 });
  }

  const { data: connection, error } = await supabase.from('house_connections').insert({
    house_a: currentMember.house_id,
    house_b: theirHouse.id,
    relationship: 'family',
    status: 'pending',
  }).select('*').single();

  if (error || !connection) {
    return NextResponse.json({ error: error?.message ?? 'Unable to create connection' }, { status: 500 });
  }

  const { data: theirAdmin } = await supabase.from('members').select('id').eq('house_id', theirHouse.id).eq('role', 'admin').maybeSingle();
  if (theirAdmin) {
    await supabase.from('notifications').insert({
      member_id: theirAdmin.id,
      type: 'network',
      title: 'Connection request',
      message: `${theirHouse.name} wants to connect with your family`,
      language: 'en',
      is_read: false,
    });
  }

  return NextResponse.json({ connectionId: connection.id });
}
