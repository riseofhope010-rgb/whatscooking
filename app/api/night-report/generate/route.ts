import { NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabase/server';
import { generateNightReportItems } from '@/lib/utils/night-report';

export async function POST(request: Request) {
  const supabase = await getSupabaseServerClient();
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { houseId } = body as { houseId: string };
  if (!houseId) return NextResponse.json({ error: 'Missing houseId' }, { status: 400 });

  // check admin
  const { data: currentMember } = await supabase.from('members').select('id, role').eq('user_id', session.user.id).eq('house_id', houseId).maybeSingle();
  if (!currentMember || (currentMember.role !== 'admin' && currentMember.role !== 'co-admin')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const today = new Date().toISOString().slice(0, 10);

  const { data: conversations } = await supabase.from('ai_conversations').select('*').eq('house_id', houseId).gte('created_at', `${today}T00:00:00Z`).lte('created_at', `${today}T23:59:59Z`);
  const { data: healthLogs } = await supabase.from('health_logs').select('*').eq('house_id', houseId).gte('log_date', today).lte('log_date', today);
  const { data: meals } = await supabase.from('meals').select('*').eq('house_id', houseId).gte('planned_date', today).lte('planned_date', today);
  const { data: members } = await supabase.from('members').select('*').eq('house_id', houseId);

  const items = generateNightReportItems({ conversations: (conversations as any) ?? [], healthLogs: (healthLogs as any) ?? [], meals: (meals as any) ?? [], members: (members as any) ?? [] });

  if (!items.length) {
    return NextResponse.json({ message: 'Nothing to report tonight', itemCount: 0 });
  }

  const { data: report, error } = await supabase.from('night_reports').insert({
    house_id: houseId,
    detected_updates: items,
    status: 'pending',
  }).select('*').single();

  if (error || !report) {
    return NextResponse.json({ error: error?.message ?? 'Unable to create report' }, { status: 500 });
  }

  // find admin member for notifications
  const { data: adminMember } = await supabase.from('members').select('id').eq('house_id', houseId).in('role', ['admin', 'co-admin']).limit(1).maybeSingle();
  if (adminMember) {
    await supabase.from('notifications').insert({
      member_id: adminMember.id,
      type: 'night_report',
      title: '🌙 Night report ready',
      message: `${items.length} updates to review`,
      language: 'en',
      is_read: false,
    });
  }

  return NextResponse.json({ reportId: report.id, itemCount: items.length });
}
