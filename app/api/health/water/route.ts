import { NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabase/server';

export async function PATCH(request: Request) {
  const supabase = await getSupabaseServerClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const memberId = body?.memberId;
  const glasses = Number(body?.glasses ?? 0);

  if (!memberId) {
    return NextResponse.json({ error: 'Missing member' }, { status: 400 });
  }

  const today = new Date().toISOString().slice(0, 10);
  const waterMl = glasses * 250;
  const { data: existingLog } = await supabase
    .from('health_logs')
    .select('*')
    .eq('member_id', memberId)
    .eq('log_date', today)
    .maybeSingle();

  if (existingLog) {
    const { data, error } = await supabase
      .from('health_logs')
      .update({ water_ml: waterMl })
      .eq('id', existingLog.id)
      .select('*')
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ water_ml: data?.water_ml ?? waterMl });
  }

  const { data, error } = await supabase
    .from('health_logs')
    .insert({
      member_id: memberId,
      log_date: today,
      calories_consumed: 0,
      protein_g: 0,
      carbs_g: 0,
      fat_g: 0,
      fibre_g: 0,
      water_ml: waterMl,
      meals_logged: [],
    })
    .select('*')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ water_ml: data?.water_ml ?? waterMl });
}
