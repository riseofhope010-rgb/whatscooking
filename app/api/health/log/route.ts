import { NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  const supabase = await getSupabaseServerClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const memberId = body?.memberId;
  const mealName = body?.mealName;
  const calories = Number(body?.calories ?? 0);
  const protein = Number(body?.protein ?? 0);
  const carbs = Number(body?.carbs ?? 0);
  const fat = Number(body?.fat ?? 0);
  const fibre = Number(body?.fibre ?? 0);

  if (!memberId || !mealName) {
    return NextResponse.json({ error: 'Missing member or meal name' }, { status: 400 });
  }

  const today = new Date().toISOString().slice(0, 10);
  const { data: existingLog } = await supabase
    .from('health_logs')
    .select('*')
    .eq('member_id', memberId)
    .eq('log_date', today)
    .maybeSingle();

  const mealEntry = { name: mealName, calories };

  if (existingLog) {
    const updatedMeals = Array.isArray(existingLog.meals_logged) ? [...existingLog.meals_logged, mealEntry] : [mealEntry];
    const { data, error } = await supabase
      .from('health_logs')
      .update({
        calories_consumed: Number(existingLog.calories_consumed ?? 0) + calories,
        protein_g: Number(existingLog.protein_g ?? 0) + protein,
        carbs_g: Number(existingLog.carbs_g ?? 0) + carbs,
        fat_g: Number(existingLog.fat_g ?? 0) + fat,
        fibre_g: Number(existingLog.fibre_g ?? 0) + fibre,
        meals_logged: updatedMeals,
      })
      .eq('id', existingLog.id)
      .select('*')
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data);
  }

  const { data, error } = await supabase
    .from('health_logs')
    .insert({
      member_id: memberId,
      log_date: today,
      calories_consumed: calories,
      protein_g: protein,
      carbs_g: carbs,
      fat_g: fat,
      fibre_g: fibre,
      water_ml: 0,
      meals_logged: [mealEntry],
    })
    .select('*')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}
