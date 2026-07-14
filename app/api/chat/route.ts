import { NextResponse } from 'next/server';
import { buildZaraSystemPrompt } from '@/lib/groq/zara';
import { groqClient, GROQ_MODEL } from '@/lib/groq/client';
import { getSupabaseServerClient } from '@/lib/supabase/server';
import type { Challenge, FamilyContext, FoodPreference, House, Meal, Member } from '@/types';

type ChatRole = 'system' | 'user' | 'assistant';

export async function POST(request: Request) {
  const supabase = await getSupabaseServerClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const messages = Array.isArray(body?.messages) ? body.messages : [];
  const houseId = body?.houseId;
  const memberId = body?.memberId;
  const language = body?.language ?? 'en';

  if (!houseId || !memberId) {
    return NextResponse.json({ error: 'Missing house or member' }, { status: 400 });
  }

  const { data: memberData } = await supabase
    .from('members')
    .select('id, name, role, is_admin, language')
    .eq('id', memberId)
    .single();

  const { data: houseData } = await supabase
    .from('houses')
    .select('id, name, ai_name')
    .eq('id', houseId)
    .single();

  const { data: membersData } = await supabase
    .from('members')
    .select('id, name, role, is_admin, language')
    .eq('house_id', houseId);

  const { data: preferencesData } = await supabase
    .from('food_preferences')
    .select('member_id, preferences, dislikes, allergy_notes')
    .eq('house_id', houseId);

  const fromDate = new Date();
  fromDate.setDate(fromDate.getDate() - 7);

  const { data: mealsData } = await supabase
    .from('meals')
    .select('id, name, meal_type, planned_date, status')
    .eq('house_id', houseId)
    .gte('planned_date', fromDate.toISOString().slice(0, 10));

  const { data: challengesData } = await supabase
    .from('challenges')
    .select('id, title, description, status')
    .eq('house_id', houseId)
    .eq('status', 'active');

  const lastUserMessage = messages[messages.length - 1]?.content ?? '';

  const familyContext: FamilyContext = {
    house: {
      id: houseData?.id ?? houseId,
      name: houseData?.name ?? 'Your home',
      house_code: '',
      ai_name: houseData?.ai_name ?? 'Zara',
      language,
      budget_weekly: null,
      budget_monthly: null,
      created_at: new Date().toISOString(),
    } as House,
    members: (membersData ?? []) as unknown as Member[],
    preferences: (preferencesData ?? []) as unknown as FoodPreference[],
    recentMeals: (mealsData ?? []) as unknown as Meal[],
    activeChallenges: (challengesData ?? []) as unknown as Challenge[],
    upcomingEvents: [],
    budgetStatus: 'balanced',
    fastingMode: memberData?.role ?? 'standard',
  };

  const systemPrompt = buildZaraSystemPrompt({
    houseName: houseData?.name ?? 'Your home',
    aiName: houseData?.ai_name ?? 'Zara',
    language,
    memberName: memberData?.name ?? 'there',
    familyContext,
  });

  const response = await groqClient.chat.completions.create({
    model: GROQ_MODEL,
    messages: [
      { role: 'system', content: systemPrompt },
      ...messages.map((message: { role?: string; content?: string }) => ({
        role: (message.role as ChatRole) ?? 'user',
        content: String(message.content ?? ''),
      })),
    ],
    max_tokens: 1024,
    temperature: 0.7,
  });

  if (lastUserMessage === '__INIT__') {
    const intro = language === 'ar'
      ? 'مرحبًا! أنا زارا، وسأتعلم عن تفضيلات الطعام في منزلك حتى أتمكن من اقتراح وجبات مناسبة جدًا.'
      : 'Hi! I am Zara, and I am learning your family\'s food preferences so I can suggest meals that feel personal and helpful.';

    await supabase.from('ai_conversations').insert([
      {
        house_id: houseId,
        member_id: memberId,
        role: 'user',
        content: lastUserMessage,
      },
    ]);

    await supabase.from('ai_conversations').insert([
      {
        house_id: houseId,
        member_id: memberId,
        role: 'assistant',
        content: intro,
      },
    ]);

    return NextResponse.json({ reply: intro });
  }

  const assistantReply = response.choices?.[0]?.message?.content ?? 'I am here to help.';
  const normalizedReply = typeof assistantReply === 'string' ? assistantReply : String(assistantReply);

  await supabase.from('ai_conversations').insert([
    {
      house_id: houseId,
      member_id: memberId,
      role: 'user',
      content: lastUserMessage,
    },
  ]);

  await supabase.from('ai_conversations').insert([
    {
      house_id: houseId,
      member_id: memberId,
      role: 'assistant',
      content: normalizedReply,
    },
  ]);

  return NextResponse.json({ reply: normalizedReply });
}
