import { NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  const supabase = await getSupabaseServerClient();
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const houseId = searchParams.get('houseId');
  const date = searchParams.get('date');
  const mealType = searchParams.get('mealType');

  if (!houseId) {
    return NextResponse.json({ error: 'Missing houseId' }, { status: 400 });
  }

  let query = supabase.from('meals').select('*').eq('house_id', houseId).order('planned_date', { ascending: false });

  if (date) {
    query = query.eq('planned_date', date);
  }

  if (mealType) {
    query = query.eq('meal_type', mealType);
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ meals: data ?? [] });
}
