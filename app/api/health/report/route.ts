import { NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  const supabase = await getSupabaseServerClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const memberId = searchParams.get('memberId');
  const period = searchParams.get('period') ?? 'daily';

  const { data: sessionMember } = await supabase.from('members').select('id, house_id, role').eq('user_id', session.user.id).maybeSingle();
  if (!sessionMember) {
    return NextResponse.json({ error: 'Member not found' }, { status: 404 });
  }

  const targetMemberId = memberId ?? sessionMember.id;
  if (targetMemberId !== sessionMember.id) {
    const { data: targetMember } = await supabase.from('members').select('id, role').eq('id', targetMemberId).maybeSingle();
    const isAdmin = sessionMember.role === 'admin' || sessionMember.role === 'co-admin';
    if (!targetMember || !isAdmin) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
  }

  const today = new Date();
  let fromDate = new Date(today);
  let toDate = new Date(today);

  if (period === 'weekly') {
    fromDate = new Date(today);
    fromDate.setDate(today.getDate() - 6);
  } else if (period === 'monthly') {
    fromDate = new Date(today.getFullYear(), today.getMonth(), 1);
    toDate = new Date(today.getFullYear(), today.getMonth() + 1, 0);
  }

  const { data: logs } = await supabase
    .from('health_logs')
    .select('*')
    .eq('member_id', targetMemberId)
    .gte('log_date', fromDate.toISOString().slice(0, 10))
    .lte('log_date', toDate.toISOString().slice(0, 10));

  const targetGoal = 2000;
  const totalCalories = (logs ?? []).reduce((sum, log) => sum + Number(log.calories_consumed ?? 0), 0);
  const avgCalories = logs?.length ? totalCalories / logs.length : 0;
  const totalProtein = (logs ?? []).reduce((sum, log) => sum + Number(log.protein_g ?? 0), 0);
  const avgWater = logs?.length ? (logs ?? []).reduce((sum, log) => sum + Number(log.water_ml ?? 0), 0) / logs.length : 0;
  const goalHitDays = (logs ?? []).filter((log) => Number(log.calories_consumed ?? 0) >= targetGoal * 0.9).length;

  return NextResponse.json({
    memberId: targetMemberId,
    period,
    totalCalories,
    avgCalories,
    totalProtein,
    avgWater,
    goalHitDays,
    days: logs?.length ?? 0,
  });
}
