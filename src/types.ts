// ─────────────────────────────────────────────────────────────────────────
// ChefMind domain types
// ─────────────────────────────────────────────────────────────────────────

export type Difficulty = 'Easy' | 'Medium' | 'Hard'

export type DietTag =
  | 'Vegetarian'
  | 'Vegan'
  | 'Gluten-free'
  | 'Dairy-free'
  | 'Nut-free'
  | 'Keto'
  | 'High protein'

export const DIET_TAGS: DietTag[] = [
  'Vegetarian',
  'Vegan',
  'Gluten-free',
  'Dairy-free',
  'Nut-free',
  'Keto',
  'High protein',
]

export interface Nutrition {
  calories: number
  protein: number // grams
  carbs: number // grams
  fat: number // grams
  fiber: number // grams
  sodium: number // milligrams
}

export interface Ingredient {
  name: string
  quantity: string // e.g. "2 cups", "200 g"
  /** present only in "cook with ingredients" results */
  have?: boolean
  /** suggested swap when the user is missing something */
  substitute?: string
}

export interface Recipe {
  id: string
  title: string
  cuisine: string
  description: string
  difficulty: Difficulty
  prepMinutes: number
  cookMinutes: number
  servings: number
  dietTags: DietTag[]
  ingredients: Ingredient[]
  steps: string[]
  nutrition: Nutrition
  /** ingredients the user lacks (cook-with-ingredients flow) */
  missing?: string[]
  createdAt: number
  source?: 'generator' | 'ingredients' | 'surprise' | 'planner'
}

export type MealSlot = 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack'

export interface PlannedMeal {
  slot: MealSlot
  title: string
  cuisine: string
  calories: number
  protein: number
  carbs: number
  fat: number
}

export interface MealDay {
  day: string // Monday..Sunday
  meals: PlannedMeal[]
}

export interface MealPlan {
  id: string
  cuisine: string
  dietTags: DietTag[]
  mealsPerDay: number
  days: MealDay[]
  grocery: GroceryItem[]
  createdAt: number
}

export interface GroceryItem {
  id: string
  name: string
  quantity: string
  category: string // Produce, Dairy, Meat, Pantry, etc.
  checked: boolean
}

export interface FridgeItem {
  id: string
  name: string
  quantity: string
  /** ISO date string; optional */
  expiry?: string
  addedAt: number
}

export interface UserPrefs {
  favoriteCuisines: string[]
  diet: DietTag[]
  defaultServings: number
}

export interface CookHistoryEntry {
  id: string
  recipeId: string
  title: string
  cookedAt: number
}
