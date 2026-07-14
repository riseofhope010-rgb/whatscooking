import { NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabase/server';
import { RECIPES } from '@/lib/data/recipes';

export async function POST(request: Request) {
  const supabase = await getSupabaseServerClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const planId = body?.planId;

  if (!planId) {
    return NextResponse.json({ error: 'Missing plan' }, { status: 400 });
  }

  const { data: sessionMember } = await supabase.from('members').select('id, role').eq('user_id', session.user.id).maybeSingle();
  if (!sessionMember || (sessionMember.role !== 'admin' && sessionMember.role !== 'co-admin')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { data: planData, error: planError } = await supabase.from('meal_plans').select('*').eq('id', planId).maybeSingle();
  if (planError || !planData) {
    return NextResponse.json({ error: 'Plan not found' }, { status: 404 });
  }

  const shoppingList = { meat: [], vegetables: [], dairy: [], grains: [], pantry: [] } as Record<string, string[]>;
  const days = Array.isArray(planData.plan_data?.days) ? planData.plan_data.days : [];

  for (const day of days) {
    for (const mealKey of ['breakfast', 'lunch', 'dinner', 'snack']) {
      const mealName = day?.[mealKey];
      if (!mealName) continue;
      const recipe = RECIPES.find((entry) => entry.name.toLowerCase() === String(mealName).toLowerCase());
      if (!recipe) continue;
      for (const ingredient of recipe.ingredients) {
        const lowered = ingredient.toLowerCase();
        if (['chicken', 'beef', 'lamb', 'fish', 'salmon', 'shrimp', 'tuna', 'pork', 'turkey'].some((value) => lowered.includes(value))) {
          shoppingList.meat.push(ingredient);
        } else if (['onion', 'tomato', 'garlic', 'pepper', 'potato', 'carrot', 'spinach', 'mushroom', 'zucchini', 'broccoli', 'cauliflower', 'lettuce'].some((value) => lowered.includes(value))) {
          shoppingList.vegetables.push(ingredient);
        } else if (['cheese', 'milk', 'cream', 'butter', 'yogurt', 'egg'].some((value) => lowered.includes(value))) {
          shoppingList.dairy.push(ingredient);
        } else if (['rice', 'pasta', 'bread', 'flour', 'noodle', 'tortilla', 'naan'].some((value) => lowered.includes(value))) {
          shoppingList.grains.push(ingredient);
        } else {
          shoppingList.pantry.push(ingredient);
        }
      }
    }
  }

  const { data, error } = await supabase.from('meal_plans').update({ status: 'approved', shopping_list: shoppingList }).eq('id', planId).select('*').single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ planId: data?.id, shoppingList });
}
