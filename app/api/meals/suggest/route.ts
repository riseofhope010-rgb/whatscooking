import { NextResponse } from 'next/server';
import { RECIPES } from '@/lib/data/recipes';
import { scoreMeals } from '@/lib/groq/meals';
import { getSupabaseServerClient } from '@/lib/supabase/server';
import type { FoodPreference, Member } from '@/types';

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
  const mealType = body?.mealType ?? 'dinner';
  const date = body?.date;

  if (!houseId || !date) {
    return NextResponse.json({ error: 'Missing house or date' }, { status: 400 });
  }

  const { data: membersData } = await supabase
    .from('members')
    .select('id, name, role, is_admin, language')
    .eq('house_id', houseId);

  const { data: preferencesData } = await supabase
    .from('food_preferences')
    .select('member_id, preferences, dislikes, allergy_notes')
    .eq('house_id', houseId);

  const sevenDaysAgo = new Date(date);
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const { data: recentMealsData } = await supabase
    .from('meals')
    .select('name')
    .eq('house_id', houseId)
    .gte('planned_date', sevenDaysAgo.toISOString().slice(0, 10));

  const recentMealNames = new Set((recentMealsData ?? []).map((meal) => meal.name).filter(Boolean));
  const familyMembers = (membersData ?? []).map((member: Record<string, unknown>) => ({
    ...member,
    allergies: Array.isArray(member.allergies) ? member.allergies : [],
    religious_rules: typeof member.religious_rules === 'string' ? member.religious_rules : null,
  })) as unknown as Member[];

  const preferences = (preferencesData ?? []).map((entry) => ({
    id: entry.member_id,
    member_id: entry.member_id,
    top_dishes: entry.preferences ?? [],
    disliked_dishes: entry.dislikes ?? [],
    cuisine_preferences: [],
    updated_at: new Date().toISOString(),
  })) as FoodPreference[];

  const eligibleRecipes = RECIPES.filter(
    (recipe) => !recentMealNames.has(recipe.name) && recipe.meal_types.includes(mealType),
  );

  const ranked = scoreMeals(eligibleRecipes, familyMembers, preferences);

  const topThree = ranked.slice(0, 3);

  const insertedMeals = [] as Array<Record<string, unknown>>;

  for (const recipe of topThree) {
    const { data, error } = await supabase.from('meals').insert({
      house_id: houseId,
      name: recipe.name,
      cuisine: recipe.cuisine,
      meal_type: mealType,
      planned_date: date,
      status: 'suggested',
      calories_per_serving: recipe.calories_per_serving,
      cook_time_minutes: recipe.cook_time_minutes,
      ingredients: recipe.ingredients,
      allergens: 'allergens' in recipe ? recipe.allergens : [],
      is_halal: 'is_halal' in recipe ? recipe.is_halal : false,
      is_vegetarian: 'is_vegetarian' in recipe ? recipe.is_vegetarian : false,
      is_vegan: 'is_vegan' in recipe ? recipe.is_vegan : false,
    }).select().single();

    if (!error && data) {
      insertedMeals.push(data);
    }
  }

  return NextResponse.json(insertedMeals);
}
