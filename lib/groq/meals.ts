import type { FoodPreference, MealWithScore, Member, Recipe } from '../../types';

export function scoreMeals(
  recipes: Recipe[],
  members: Member[],
  preferences: FoodPreference[],
): MealWithScore[] {
  const preferenceMap = new Map(preferences.map((item) => [item.member_id, item]));

  const scoredMeals = recipes
    .map((recipe) => {
      const mealName = recipe.name.toLowerCase();
      const allergies = members.flatMap((member) => member.allergies ?? []);
      const hasAllergyConflict = allergies.some((allergy) =>
        recipe.allergens.some((item) => item.toLowerCase() === allergy.toLowerCase()),
      );

      const requiresHalal = members.some((member) => member.religious_rules?.toLowerCase().includes('halal'));
      const requiresVegetarian = members.some((member) => member.religious_rules?.toLowerCase().includes('vegetarian'));

      if (hasAllergyConflict || (requiresHalal && !recipe.is_halal) || (requiresVegetarian && !recipe.is_vegetarian)) {
        return {
          ...recipe,
          id: recipe.id,
          house_id: '',
          name: recipe.name,
          meal_type: 'dinner',
          planned_date: '',
          status: 'suggested',
          ingredients: recipe.ingredients,
          calories_per_serving: recipe.calories_per_serving,
          cook_time_minutes: recipe.cook_time_minutes,
          cuisine: recipe.cuisine,
          created_at: '',
          score: -999,
          matchingMembers: 0,
        } as MealWithScore;
      }

      let score = 0;
      let matchingMembers = 0;

      for (const member of members) {
        const preference = preferenceMap.get(member.id);
        if (!preference) continue;

        if (preference.top_dishes.some((dish) => dish.toLowerCase() === mealName)) {
          score += 2;
          matchingMembers += 1;
        }

        const cuisineMatches = preference.cuisine_preferences.some((cuisine) =>
          cuisine.toLowerCase() === recipe.cuisine.toLowerCase(),
        );
        if (cuisineMatches) {
          score += 1;
        }

        const dislikedMatches = preference.disliked_dishes.some((dish) => dish.toLowerCase() === mealName);
        if (dislikedMatches) {
          score -= 2;
        }
      }

      return {
        ...recipe,
        id: recipe.id,
        house_id: '',
        name: recipe.name,
        meal_type: 'dinner',
        planned_date: '',
        status: 'suggested',
        ingredients: recipe.ingredients,
        calories_per_serving: recipe.calories_per_serving,
        cook_time_minutes: recipe.cook_time_minutes,
        cuisine: recipe.cuisine,
        created_at: '',
        score,
        matchingMembers,
      } as MealWithScore;
    })
    .filter((meal) => meal.score !== -999)
    .sort((a, b) => b.score - a.score);

  return scoredMeals;
}
