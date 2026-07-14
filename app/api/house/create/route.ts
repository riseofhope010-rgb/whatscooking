import { NextResponse } from 'next/server';
import { getSupabaseServerClient } from '../../../../lib/supabase/server';
import { generateHouseCode } from '../../../../lib/utils/house-code';

export async function POST(request: Request) {
  const supabase = await getSupabaseServerClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const { houseName, aiName, adminName, relationship, language, age } = body as {
    houseName: string;
    aiName: string;
    adminName: string;
    relationship: string;
    language: string;
    age: number | null;
  };

  let houseCode = generateHouseCode(houseName);
  let createdHouse = null;

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const { data, error } = await supabase.from('houses').insert({
      name: houseName,
      house_code: houseCode,
      ai_name: aiName,
      language,
      budget_weekly: null,
      budget_monthly: null,
    }).select('*').single();

    if (!error) {
      createdHouse = data;
      break;
    }

    if (error.code === '23505') {
      houseCode = generateHouseCode(houseName);
      continue;
    }

    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!createdHouse) {
    return NextResponse.json({ error: 'Unable to create house' }, { status: 500 });
  }

  const { data: memberData, error: memberError } = await supabase.from('members').insert({
    house_id: createdHouse.id,
    user_id: session.user.id,
    name: adminName,
    relationship,
    role: 'admin',
    language,
    age,
    is_child: false,
    calorie_goal: null,
    health_conditions: [],
    allergies: [],
    religious_rules: null,
    fasting_mode: 'none',
    water_goal_ml: 2000,
    is_public: false,
  }).select('*').single();

  if (memberError) {
    return NextResponse.json({ error: memberError.message }, { status: 500 });
  }

  return NextResponse.json({ houseId: createdHouse.id, houseCode, aiName, memberId: memberData.id });
}
