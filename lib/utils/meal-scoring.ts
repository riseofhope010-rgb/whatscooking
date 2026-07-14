const cuisineKeywordMap: Record<string, string> = {
  biryani: 'Indian',
  curry: 'Indian',
  pasta: 'Italian',
  pizza: 'Italian',
  tacos: 'Mexican',
  enchiladas: 'Mexican',
  sushi: 'Japanese',
  ramen: 'Japanese',
  burger: 'American',
  shawarma: 'Middle Eastern',
  hummus: 'Middle Eastern',
  wonton: 'Chinese',
  'fried rice': 'Chinese',
};

export function extractCuisinesFromDishes(dishes: string[]): string[] {
  const cuisines = new Set<string>();

  for (const dish of dishes) {
    const normalizedDish = dish.toLowerCase();
    for (const [keyword, cuisine] of Object.entries(cuisineKeywordMap)) {
      if (normalizedDish.includes(keyword)) {
        cuisines.add(cuisine);
      }
    }
  }

  return Array.from(cuisines);
}

export function calculateNutritionFromMeals(
  meals: { calories: number; protein?: number; carbs?: number; fat?: number }[],
): { totalCalories: number; totalProtein: number; totalCarbs: number; totalFat: number } {
  return meals.reduce(
    (totals, meal) => ({
      totalCalories: totals.totalCalories + meal.calories,
      totalProtein: totals.totalProtein + (meal.protein ?? 0),
      totalCarbs: totals.totalCarbs + (meal.carbs ?? 0),
      totalFat: totals.totalFat + (meal.fat ?? 0),
    }),
    { totalCalories: 0, totalProtein: 0, totalCarbs: 0, totalFat: 0 },
  );
}

export function isWithinBudget(mealCost: number, remainingBudget: number): boolean {
  return mealCost <= remainingBudget;
}
