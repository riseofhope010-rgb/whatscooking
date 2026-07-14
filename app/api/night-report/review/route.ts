import { NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  const supabase = await getSupabaseServerClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { reportId, actions } = body as { reportId: string; actions: Array<{ updateId: string; action: 'approve' | 'reject' | 'edit'; editedValue?: string }>; };

  if (!reportId || !Array.isArray(actions)) {
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
  }

  const { data: currentMember } = await supabase.from('members').select('id, house_id, role').eq('user_id', session.user.id).maybeSingle();
  if (!currentMember || (currentMember.role !== 'admin' && currentMember.role !== 'co-admin')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { data: report } = await supabase.from('night_reports').select('*').eq('id', reportId).maybeSingle();
  if (!report) return NextResponse.json({ error: 'Report not found' }, { status: 404 });

  const detected = Array.isArray(report.detected_updates) ? report.detected_updates : [];

  for (const act of actions) {
    const idx = detected.findIndex((item: any) => item.id === act.updateId);
    if (idx === -1) continue;
    detected[idx].admin_action = act.action;
    if (act.action === 'edit' && typeof act.editedValue === 'string') {
      detected[idx].edited_value = act.editedValue;
    }

    if (act.action === 'approve' && detected[idx].type === 'preference_change') {
      // apply preference change: naive patch to food_preferences for affected member
      const affectedId = detected[idx].affected_member_id;
      if (affectedId) {
        // For simplicity, append a flag to top_dishes indicating change (real logic would parse edited value)
        const { data: pref } = await supabase.from('food_preferences').select('*').eq('member_id', affectedId).maybeSingle();
        if (pref) {
          const newTop = Array.isArray(pref.top_dishes) ? pref.top_dishes : [];
          // add a placeholder note
          newTop.push('Updated via night report');
          await supabase.from('food_preferences').update({ top_dishes: newTop }).eq('member_id', affectedId);
        } else {
          await supabase.from('food_preferences').insert({ member_id: affectedId, top_dishes: ['Updated via night report'], disliked_dishes: [], cuisine_preferences: [] });
        }
      }
    }
  }

  const { error } = await supabase.from('night_reports').update({ detected_updates: detected, admin_reviewed_at: new Date().toISOString(), status: 'approved' }).eq('id', reportId).select('*').single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ processed: actions.length });
}
