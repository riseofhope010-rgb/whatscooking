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
  const mealId = body?.mealId;

  if (!mealId) {
    return NextResponse.json({ error: 'Missing meal' }, { status: 400 });
  }

  const { data: memberData } = await supabase
    .from('members')
    .select('id, is_admin, house_id')
    .eq('user_id', session.user.id)
    .single();

  if (!memberData?.is_admin) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { data, error } = await supabase
    .from('meals')
    .update({ status: 'approved' })
    .eq('id', mealId)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}
