import { NextResponse } from 'next/server';
import { groqClient, GROQ_MODEL } from '@/lib/groq/client';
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
  const houseId = body?.houseId;
  const startDate = body?.startDate;

  if (!houseId || !startDate) {
    return NextResponse.json({ error: 'Missing house or date' }, { status: 400 });
  }

  const { data: sessionMember } = await supabase.from('members').select('id, role').eq('user_id', session.user.id).maybeSingle();
  if (!sessionMember || (sessionMember.role !== 'admin' && sessionMember.role !== 'co-admin')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { data: houseData } = await supabase.from('houses').select('*').eq('id', houseId).maybeSingle();
  const { data: membersData } = await supabase.from('members').select('name, allergies, religious_rules').eq('house_id', houseId);

  const memberNames = (membersData ?? []).map((member) => member.name).join(', ');
  const dietaryRestrictions = (membersData ?? []).map((member) => `${member.name}: allergies ${member.allergies?.join(', ') || 'none'}; religious rules ${member.religious_rules || 'none'}`).join(' | ');

  const prompt = `Generate a 7-day meal plan for a family. Members: ${memberNames}. Dietary restrictions: ${dietaryRestrictions}. Budget: ${houseData?.budget_weekly ?? 100}. Return ONLY valid JSON in this exact format: { "days": [{ "date": "YYYY-MM-DD", "breakfast": "Meal Name", "lunch": "Meal Name", "dinner": "Meal Name", "snack": "Meal Name" }] }. 7 days starting from ${startDate}. Vary cuisines. Respect all dietary restrictions.`;

  const response = await groqClient.chat.completions.create({
    model: GROQ_MODEL,
    messages: [{ role: 'user', content: prompt }],
    max_tokens: 2000,
    temperature: 0.7,
  });

  const text = response.choices?.[0]?.message?.content ?? '';
  const clean = String(text).replace(/```json|```/g, '').trim();
  let parsed: { days?: Array<Record<string, string>> } = {};
  try {
    parsed = JSON.parse(clean);
  } catch {
    parsed = { days: [] };
  }

  const { data: planData, error } = await supabase.from('meal_plans').insert({
    house_id: houseId,
    plan_type: 'weekly',
    start_date: startDate,
    end_date: new Date(new Date(startDate).getTime() + 6 * 86400000).toISOString().slice(0, 10),
    status: 'draft',
    plan_data: parsed,
    shopping_list: {},
    budget_allocated: houseData?.budget_weekly ?? null,
    budget_spent: 0,
  }).select('*').single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ planId: planData?.id, planData: parsed });
}
