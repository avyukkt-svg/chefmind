import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type {
  Recipe,
  FridgeItem,
  MealPlan,
  GroceryItem,
  UserPrefs,
  CookHistoryEntry,
} from './types'
import { uid } from './lib/util'
import { cloudLoad, cloudSave } from './lib/supabase'
import { hasSupabase } from './lib/config'

interface AppState {
  savedRecipes: Recipe[]
  fridge: FridgeItem[]
  mealPlans: MealPlan[]
  grocery: GroceryItem[]
  history: CookHistoryEntry[]
  prefs: UserPrefs
  hydratedFromCloud: boolean

  // recipes
  saveRecipe: (r: Recipe) => void
  unsaveRecipe: (id: string) => void
  isSaved: (id: string) => boolean

  // fridge
  addFridgeItem: (item: Omit<FridgeItem, 'id' | 'addedAt'>) => void
  removeFridgeItem: (id: string) => void
  updateFridgeItem: (id: string, patch: Partial<FridgeItem>) => void

  // meal plans
  saveMealPlan: (p: MealPlan) => void
  removeMealPlan: (id: string) => void

  // grocery
  addGrocery: (items: Omit<GroceryItem, 'id' | 'checked'>[]) => void
  toggleGrocery: (id: string) => void
  removeGrocery: (id: string) => void
  clearCheckedGrocery: () => void

  // history + prefs
  logCooked: (r: Recipe) => void
  setPrefs: (patch: Partial<UserPrefs>) => void

  hydrateFromCloud: () => Promise<void>
}

const defaultPrefs: UserPrefs = {
  favoriteCuisines: [],
  diet: [],
  defaultServings: 2,
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      savedRecipes: [],
      fridge: [],
      mealPlans: [],
      grocery: [],
      history: [],
      prefs: defaultPrefs,
      hydratedFromCloud: false,

      saveRecipe: (r) =>
        set((s) =>
          s.savedRecipes.some((x) => x.id === r.id)
            ? s
            : { savedRecipes: [{ ...r }, ...s.savedRecipes] },
        ),
      unsaveRecipe: (id) =>
        set((s) => ({ savedRecipes: s.savedRecipes.filter((r) => r.id !== id) })),
      isSaved: (id) => get().savedRecipes.some((r) => r.id === id),

      addFridgeItem: (item) =>
        set((s) => ({
          fridge: [{ ...item, id: uid(), addedAt: Date.now() }, ...s.fridge],
        })),
      removeFridgeItem: (id) =>
        set((s) => ({ fridge: s.fridge.filter((f) => f.id !== id) })),
      updateFridgeItem: (id, patch) =>
        set((s) => ({
          fridge: s.fridge.map((f) => (f.id === id ? { ...f, ...patch } : f)),
        })),

      saveMealPlan: (p) => set((s) => ({ mealPlans: [p, ...s.mealPlans] })),
      removeMealPlan: (id) =>
        set((s) => ({ mealPlans: s.mealPlans.filter((p) => p.id !== id) })),

      addGrocery: (items) =>
        set((s) => {
          const existing = new Set(
            s.grocery.map((g) => g.name.toLowerCase().trim()),
          )
          const fresh = items
            .filter((i) => !existing.has(i.name.toLowerCase().trim()))
            .map((i) => ({ ...i, id: uid(), checked: false }))
          return { grocery: [...fresh, ...s.grocery] }
        }),
      toggleGrocery: (id) =>
        set((s) => ({
          grocery: s.grocery.map((g) =>
            g.id === id ? { ...g, checked: !g.checked } : g,
          ),
        })),
      removeGrocery: (id) =>
        set((s) => ({ grocery: s.grocery.filter((g) => g.id !== id) })),
      clearCheckedGrocery: () =>
        set((s) => ({ grocery: s.grocery.filter((g) => !g.checked) })),

      logCooked: (r) =>
        set((s) => ({
          history: [
            { id: uid(), recipeId: r.id, title: r.title, cookedAt: Date.now() },
            ...s.history,
          ].slice(0, 100),
        })),
      setPrefs: (patch) => set((s) => ({ prefs: { ...s.prefs, ...patch } })),

      hydrateFromCloud: async () => {
        if (!hasSupabase || get().hydratedFromCloud) return
        const remote = (await cloudLoad()) as Partial<AppState> | null
        if (remote) {
          set({
            savedRecipes: remote.savedRecipes ?? get().savedRecipes,
            fridge: remote.fridge ?? get().fridge,
            mealPlans: remote.mealPlans ?? get().mealPlans,
            grocery: remote.grocery ?? get().grocery,
            history: remote.history ?? get().history,
            prefs: { ...defaultPrefs, ...(remote.prefs ?? get().prefs) },
          })
        }
        set({ hydratedFromCloud: true })
      },
    }),
    {
      name: 'chefmind:v1',
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        savedRecipes: s.savedRecipes,
        fridge: s.fridge,
        mealPlans: s.mealPlans,
        grocery: s.grocery,
        history: s.history,
        prefs: s.prefs,
      }),
    },
  ),
)

// Mirror every change up to the cloud (debounced inside cloudSave).
if (hasSupabase) {
  useStore.subscribe((s) => {
    if (!s.hydratedFromCloud) return
    cloudSave({
      savedRecipes: s.savedRecipes,
      fridge: s.fridge,
      mealPlans: s.mealPlans,
      grocery: s.grocery,
      history: s.history,
      prefs: s.prefs,
    })
  })
}
