import { groqChat } from './groq'
import type {
  DietTag,
  MealPlan,
  Recipe,
  Nutrition,
  Ingredient,
  GroceryItem,
} from '@/types'
import { uid } from './util'

// ─────────────────────────────────────────────────────────────────────────
// High-level AI helpers. Each returns clean, typed domain objects.
// Recipes are validated for authenticity; impossible dishes are rejected.
// ─────────────────────────────────────────────────────────────────────────

export const RECIPE_NOT_FOUND = '__NOT_FOUND__'

const FAST_MODEL = 'llama-3.1-8b-instant'

/**
 * Lightweight Groq-powered autocorrect for free-text inputs. Conservative by
 * design: fixes spelling/obvious typos and capitalisation only — never changes
 * the user's meaning, adds words, or "corrects" valid food/cuisine names.
 * Returns the original text on any failure (autocorrect must never block input).
 */
export async function correctText(text: string): Promise<string> {
  const input = text.trim()
  if (input.length < 2 || input.length > 200) return text
  try {
    const raw = await groqChat(
      [
        {
          role: 'system',
          content:
            'You are a spelling autocorrector for a cooking app. Fix only spelling/typos and capitalisation in the user text. Do NOT translate, rephrase, add, remove, or explain. Keep valid ingredient, dish and cuisine names intact. Respond ONLY with JSON: {"corrected": string}.',
        },
        { role: 'user', content: input },
      ],
      { json: true, temperature: 0, maxTokens: 120, model: FAST_MODEL },
    )
    const data: any = extractJson(raw)
    const corrected = typeof data?.corrected === 'string' ? data.corrected.trim() : ''
    // Guard against the model going rogue (huge expansions, emptied text).
    if (!corrected || corrected.length > input.length + 30) return text
    return corrected
  } catch {
    return text
  }
}

/** Thrown when the requested dish isn't a real recipe. */
export class RecipeNotFoundError extends Error {
  constructor() {
    super('This recipe does not exist. Please enter another dish.')
    this.name = 'RecipeNotFoundError'
  }
}

function extractJson(raw: string): unknown {
  // Models sometimes wrap JSON in prose or ```json fences. Be forgiving.
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/i)
  const candidate = fenced ? fenced[1] : raw
  const start = candidate.indexOf('{')
  const end = candidate.lastIndexOf('}')
  if (start === -1 || end === -1) throw new Error('No JSON object found.')
  return JSON.parse(candidate.slice(start, end + 1))
}

function num(v: unknown, fallback = 0): number {
  const n = typeof v === 'string' ? parseFloat(v) : (v as number)
  return Number.isFinite(n) ? Math.round(n) : fallback
}

function normNutrition(n: any): Nutrition {
  return {
    calories: num(n?.calories),
    protein: num(n?.protein),
    carbs: num(n?.carbs),
    fat: num(n?.fat),
    fiber: num(n?.fiber),
    sodium: num(n?.sodium),
  }
}

function normIngredients(arr: any): Ingredient[] {
  if (!Array.isArray(arr)) return []
  return arr
    .map((i) => {
      if (typeof i === 'string') return { name: i, quantity: '' }
      return {
        name: String(i?.name ?? '').trim(),
        quantity: String(i?.quantity ?? '').trim(),
        have: typeof i?.have === 'boolean' ? i.have : undefined,
        substitute: i?.substitute ? String(i.substitute) : undefined,
      }
    })
    .filter((i) => i.name)
}

function normDietTags(arr: any): DietTag[] {
  const valid: DietTag[] = [
    'Vegetarian',
    'Vegan',
    'Gluten-free',
    'Dairy-free',
    'Nut-free',
    'Keto',
    'High protein',
  ]
  if (!Array.isArray(arr)) return []
  return arr.filter((t): t is DietTag => valid.includes(t))
}

function toRecipe(data: any, source: Recipe['source']): Recipe {
  const steps: string[] = Array.isArray(data?.steps)
    ? data.steps.map((s: unknown) => String(s).trim()).filter(Boolean)
    : []
  return {
    id: uid(),
    title: String(data?.title ?? 'Untitled dish').trim(),
    cuisine: String(data?.cuisine ?? 'International').trim(),
    description: String(data?.description ?? '').trim(),
    difficulty: ['Easy', 'Medium', 'Hard'].includes(data?.difficulty)
      ? data.difficulty
      : 'Medium',
    prepMinutes: num(data?.prepMinutes, 10),
    cookMinutes: num(data?.cookMinutes, 20),
    servings: num(data?.servings, 2) || 2,
    dietTags: normDietTags(data?.dietTags),
    ingredients: normIngredients(data?.ingredients),
    steps,
    nutrition: normNutrition(data?.nutrition),
    missing: Array.isArray(data?.missing)
      ? data.missing.map((m: unknown) => String(m)).filter(Boolean)
      : undefined,
    createdAt: Date.now(),
    source,
  }
}

const RECIPE_SCHEMA = `Return ONLY a JSON object with this exact shape:
{
  "exists": true,
  "title": string,
  "cuisine": string,
  "description": string (1-2 appetizing sentences),
  "difficulty": "Easy" | "Medium" | "Hard",
  "prepMinutes": number,
  "cookMinutes": number,
  "servings": number,
  "dietTags": array of any of ["Vegetarian","Vegan","Gluten-free","Dairy-free","Nut-free","Keto","High protein"] that genuinely apply,
  "ingredients": [{ "name": string, "quantity": string (with units) }],
  "steps": [string, ...] (clear, ordered, realistic cooking instructions),
  "nutrition": { "calories": number, "protein": number, "carbs": number, "fat": number, "fiber": number, "sodium": number } (per serving, realistic)
}
Rules: portions must be realistic and authentic to the cuisine. Never invent impossible
techniques. If the requested dish is not a real, makeable recipe, instead return
{"exists": false}.`

function dietLine(diet: DietTag[]): string {
  return diet.length
    ? `The recipe MUST strictly respect these dietary restrictions: ${diet.join(', ')}.`
    : ''
}

export async function generateRecipe(
  query: string,
  diet: DietTag[] = [],
  servings?: number,
): Promise<Recipe> {
  const raw = await groqChat(
    [
      {
        role: 'system',
        content:
          'You are ChefMind, a world-class chef and registered nutritionist. You output strict JSON only.',
      },
      {
        role: 'user',
        content: `Create a complete, authentic recipe for: "${query}".
${servings ? `Scale ingredients for ${servings} servings.` : ''}
${dietLine(diet)}
${RECIPE_SCHEMA}`,
      },
    ],
    { json: true, temperature: 0.6 },
  )
  const data: any = extractJson(raw)
  if (data?.exists === false) throw new RecipeNotFoundError()
  const recipe = toRecipe(data, 'generator')
  if (!recipe.steps.length || !recipe.ingredients.length) {
    throw new RecipeNotFoundError()
  }
  return recipe
}

export async function cookWithIngredients(
  have: string[],
  diet: DietTag[] = [],
): Promise<Recipe> {
  const raw = await groqChat(
    [
      {
        role: 'system',
        content:
          'You are ChefMind, a resourceful chef who builds great meals from what people already have. JSON only.',
      },
      {
        role: 'user',
        content: `I have these ingredients: ${have.join(', ')}.
Create ONE realistic recipe that primarily uses what I have. ${dietLine(diet)}
Use the recipe schema below, with two additions:
- each ingredient also has "have": boolean (true if it's in my list) and optional "substitute": string (an alternative if I'm missing it)
- add "missing": [string] listing ingredients I'd need to buy.
${RECIPE_SCHEMA}`,
      },
    ],
    { json: true, temperature: 0.7 },
  )
  const data: any = extractJson(raw)
  if (data?.exists === false) throw new RecipeNotFoundError()
  return toRecipe(data, 'ingredients')
}

const SURPRISE_PROMPTS = [
  'a delightful dish from a cuisine most people rarely cook at home',
  'an impressive but achievable weeknight dinner',
  'a comforting dish perfect for the current season',
  'a vibrant, healthy bowl bursting with flavor',
  'a crowd-pleasing dish from a random world cuisine',
]

export async function surpriseRecipe(diet: DietTag[] = []): Promise<Recipe> {
  const pick = SURPRISE_PROMPTS[Math.floor(Math.random() * SURPRISE_PROMPTS.length)]
  const raw = await groqChat(
    [
      {
        role: 'system',
        content: 'You are ChefMind. Surprise the user with something wonderful. JSON only.',
      },
      {
        role: 'user',
        content: `Invent and fully specify ${pick}. Be creative and pick a specific named dish.
${dietLine(diet)}
${RECIPE_SCHEMA}`,
      },
    ],
    { json: true, temperature: 1.0 },
  )
  const data: any = extractJson(raw)
  return toRecipe(data, 'surprise')
}

// ── Meal planning ─────────────────────────────────────────────────────────

function normGrocery(arr: any): GroceryItem[] {
  if (!Array.isArray(arr)) return []
  return arr
    .map((g) => ({
      id: uid(),
      name: String(g?.name ?? '').trim(),
      quantity: String(g?.quantity ?? '').trim(),
      category: String(g?.category ?? 'Other').trim(),
      checked: false,
    }))
    .filter((g) => g.name)
}

export async function generateMealPlan(
  cuisine: string,
  diet: DietTag[],
  mealsPerDay: number,
): Promise<MealPlan> {
  const slots = ['Breakfast', 'Lunch', 'Dinner', 'Snack'].slice(0, mealsPerDay)
  const raw = await groqChat(
    [
      {
        role: 'system',
        content:
          'You are ChefMind, an expert meal planner and nutritionist. JSON only.',
      },
      {
        role: 'user',
        content: `Build a 7-day weekly meal plan.
Cuisine preference: ${cuisine || 'varied'}. ${dietLine(diet)}
Each day has exactly these meals: ${slots.join(', ')}.
Return ONLY JSON:
{
  "days": [
    { "day": "Monday", "meals": [
      { "slot": "Breakfast", "title": string, "cuisine": string, "calories": number, "protein": number, "carbs": number, "fat": number }
    ]}
  ],   // exactly 7 days Monday..Sunday
  "grocery": [ { "name": string, "quantity": string, "category": string } ]  // consolidated shopping list grouped by category
}
Macros are per serving and realistic. Grocery quantities cover the whole week.`,
      },
    ],
    { json: true, temperature: 0.7, maxTokens: 6000 },
  )
  const data: any = extractJson(raw)
  const days = Array.isArray(data?.days)
    ? data.days.map((d: any) => ({
        day: String(d?.day ?? '').trim(),
        meals: Array.isArray(d?.meals)
          ? d.meals.map((m: any) => ({
              slot: m?.slot ?? 'Dinner',
              title: String(m?.title ?? '').trim(),
              cuisine: String(m?.cuisine ?? cuisine).trim(),
              calories: num(m?.calories),
              protein: num(m?.protein),
              carbs: num(m?.carbs),
              fat: num(m?.fat),
            }))
          : [],
      }))
    : []
  return {
    id: uid(),
    cuisine,
    dietTags: diet,
    mealsPerDay,
    days,
    grocery: normGrocery(data?.grocery),
    createdAt: Date.now(),
  }
}
