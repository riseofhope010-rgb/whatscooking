import { NextResponse } from 'next/server';
import { getSupabaseServerClient } from '../../../../lib/supabase/server';

export async function POST(request: Request) {
  const supabase = await getSupabaseServerClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const { houseCode } = body as { houseCode: string };

  const { data: houseData } = await supabase.from('houses').select('*').eq('house_code', houseCode).maybeSingle();
  if (!houseData) {
    return NextResponse.json({ error: 'House not found' }, { status: 404 });
  }

  const { data: existingMember } = await supabase.from('members').select('*').eq('house_id', houseData.id).eq('user_id', session.user.id).maybeSingle();
  if (existingMember) {
    return NextResponse.json({ error: 'Already a member' }, { status: 409 });
  }

  const { data: currentUser } = await supabase.from('members').select('id, name').eq('house_id', houseData.id).eq('role', 'admin').maybeSingle();
  const { data: memberData, error: memberError } = await supabase.from('members').insert({
    house_id: houseData.id,
    user_id: session.user.id,
    name: session.user.email ?? 'New member',
    relationship: 'Other',
    role: 'adult',
    language: 'English',
    age: null,
    is_child: false,
    calorie_goal: null,
    health_conditions: [],
    allergies: [],
    religious_rules: null,
    fasting_mode: 'none',
    water_goal_ml: 2000,
    is_public: false,
  }).select('*').single();

  if (memberError || !memberData) {
    return NextResponse.json({ error: memberError?.message || 'Unable to create membership' }, { status: 500 });
  }

  if (currentUser) {
    await supabase.from('notifications').insert({
      member_id: currentUser.id,
      type: 'new_member',
      title: 'New member wants to join',
      message: `${memberData.name} wants to join your house`,
      language: 'en',
      is_read: false,
    });
  }

  return NextResponse.json({ success: true, houseName: houseData.name });
}
