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

  if (!houseId) {
    return NextResponse.json({ error: 'Missing houseId' }, { status: 400 });
  }

  const { data, error } = await supabase
    .from('meal_plans')
    .select('*')
    .eq('house_id', houseId)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ plan: data ?? null });
}
