export interface House {
  id: string;
  name: string;
  house_code: string;
  ai_name: string;
  language: string;
  budget_weekly: number | null;
  budget_monthly: number | null;
  created_at: string;
}

export interface Member {
  id: string;
  house_id: string;
  user_id: string | null;
  name: string;
  relationship: string;
  role: 'admin' | 'co-admin' | 'adult' | 'child' | 'guest';
  language: string;
  age: number | null;
  is_child: boolean;
  calorie_goal: number | null;
  health_conditions: string[];
  allergies: string[];
  religious_rules: string | null;
  fasting_mode: string;
  water_goal_ml: number;
  is_public: boolean;
  joined_at: string;
}

export interface FoodPreference {
  id: string;
  member_id: string;
  top_dishes: string[];
  disliked_dishes: string[];
  cuisine_preferences: string[];
  updated_at: string;
}

export interface Meal {
  id: string;
  house_id: string;
  name: string;
  meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  planned_date: string;
  status: 'suggested' | 'voted' | 'approved' | 'cooked' | 'skipped';
  ingredients: string[];
  calories_per_serving: number;
  cook_time_minutes: number;
  cuisine: string;
  created_at: string;
}

export interface MealWithScore extends Meal {
  score: number;
  matchingMembers: number;
}

export interface Vote {
  id: string;
  meal_id: string;
  member_id: string;
  rating: number;
  voted_at: string;
}

export interface MealPlan {
  id: string;
  house_id: string;
  plan_type: 'daily' | 'weekly' | 'monthly';
  start_date: string;
  end_date: string;
  status: 'draft' | 'approved' | 'active' | 'completed';
  plan_data: Record<string, unknown>;
  shopping_list: Record<string, unknown>;
  budget_allocated: number | null;
  budget_spent: number | null;
  created_at: string;
}

export interface HealthLog {
  id: string;
  member_id: string;
  log_date: string;
  calories_consumed: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  fibre_g: number;
  water_ml: number;
  meals_logged: Record<string, unknown>[];
}

export interface Challenge {
  id: string;
  house_id: string | null;
  group_id: string | null;
  created_by: string;
  title: string;
  description: string;
  category: 'food' | 'health' | 'fitness' | 'custom';
  duration_type: 'daily' | 'weekly' | 'monthly' | 'custom';
  start_date: string;
  end_date: string;
  status: 'active' | 'completed' | 'failed';
  is_group_challenge: boolean;
}

export interface ChallengeParticipant {
  id: string;
  challenge_id: string;
  member_id: string;
  score: number;
  streak: number;
  completed_days: number;
  joined_at: string;
}

export interface Group {
  id: string;
  name: string;
  group_type: 'friends' | 'office' | 'college' | 'custom';
  group_code: string;
  admin_ids: string[];
  created_at: string;
}

export interface GroupMember {
  id: string;
  group_id: string;
  member_id: string;
  joined_at: string;
}

export interface HouseConnection {
  id: string;
  house_a: string;
  house_b: string;
  relationship: string;
  status: 'pending' | 'connected';
  connected_at: string;
}

export interface AIConversation {
  id: string;
  house_id: string;
  member_id: string;
  role: 'user' | 'assistant';
  content: string;
  language: string;
  created_at: string;
}

export interface NightReportItem {
  id: string;
  type: 'preference_change' | 'health_mention' | 'event' | 'budget_alert' | 'birthday' | 'challenge' | 'inactive_member';
  description: string;
  affected_member_id: string;
  suggested_action: string;
  admin_action?: 'approve' | 'reject' | 'edit';
  edited_value?: string;
}

export interface NightReport {
  id: string;
  house_id: string;
  report_date: string;
  detected_updates: NightReportItem[];
  status: 'pending' | 'approved' | 'rejected' | 'partial';
  admin_reviewed_at: string | null;
  created_at: string;
}

export interface Notification {
  id: string;
  member_id: string;
  type: string;
  title: string;
  message: string;
  language: string;
  is_read: boolean;
  created_at: string;
}

export interface Achievement {
  id: string;
  member_id: string;
  type: string;
  title: string;
  earned_at: string;
}

export interface Recipe {
  id: string;
  name: string;
  slug: string;
  cuisine: string;
  description: string;
  meal_types: string[];
  calories_per_serving: number;
  cook_time_minutes: number;
  ingredients: string[];
  allergens: string[];
  is_halal: boolean;
  is_vegetarian: boolean;
  is_vegan: boolean;
}

export interface FamilyContext {
  house: House;
  members: Member[];
  preferences: FoodPreference[];
  recentMeals: Meal[];
  activeChallenges: Challenge[];
  upcomingEvents: string[];
  budgetStatus: string;
  fastingMode: string;
}
