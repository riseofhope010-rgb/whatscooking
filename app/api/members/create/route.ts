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
  const { houseId, name, relationship, age, isChild, healthConditions, allergies, religiousRules } = body as {
    houseId: string;
    name: string;
    relationship: string;
    age: number | null;
    isChild: boolean;
    healthConditions: string[];
    allergies: string[];
    religiousRules: string | null;
  };

  const { data: adminMember } = await supabase.from('members').select('*').eq('user_id', session.user.id).eq('house_id', houseId).maybeSingle();
  if (!adminMember || (adminMember.role !== 'admin' && adminMember.role !== 'co-admin')) {
    return NextResponse.json({ error: 'Only admins can add members' }, { status: 403 });
  }

  const { data: memberData, error } = await supabase.from('members').insert({
    house_id: houseId,
    user_id: null,
    name,
    relationship,
    role: isChild ? 'child' : 'adult',
    language: 'English',
    age,
    is_child: isChild,
    calorie_goal: null,
    health_conditions: healthConditions ?? [],
    allergies: allergies ?? [],
    religious_rules: religiousRules ?? null,
    fasting_mode: 'none',
    water_goal_ml: 2000,
    is_public: false,
  }).select('*').single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(memberData);
}
