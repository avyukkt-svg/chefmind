import { useState } from 'react'
import { Plus, X, Salad, Refrigerator } from 'lucide-react'
import { cookWithIngredients, correctText } from '@/lib/ai'
import type { DietTag, Recipe } from '@/types'
import { useStore } from '@/store'
import { useSession } from '@/session'
import { PageIntro, DietPicker, AiNotice } from '@/components/common'
import { RecipeView } from '@/components/RecipeView'
import { classNames } from '@/lib/util'

export default function Ingredients() {
  const prefs = useStore((s) => s.prefs)
  const fridge = useStore((s) => s.fridge)
  const toast = useSession((s) => s.toast)
  const runGeneration = useSession((s) => s.runGeneration)

  const [items, setItems] = useState<string[]>([])
  const [draft, setDraft] = useState('')
  const [diet, setDiet] = useState<DietTag[]>(prefs.diet)
  const [loading, setLoading] = useState(false)
  const [recipe, setRecipe] = useState<Recipe | null>(null)

  const add = async (raw: string) => {
    const v0 = raw.trim().replace(/,$/, '')
    if (!v0) return
    setDraft('')
    // Autocorrect the ingredient name before adding (non-blocking for typing).
    const v = await correctText(v0)
    setItems((arr) =>
      arr.some((i) => i.toLowerCase() === v.toLowerCase()) ? arr : [...arr, v],
    )
  }
  const remove = (v: string) => setItems((arr) => arr.filter((i) => i !== v))

  const fromFridge = () => {
    const names = fridge.map((f) => f.name)
    const merged = Array.from(new Set([...items, ...names]))
    setItems(merged)
    if (names.length === 0) toast('Your smart fridge is empty', 'info')
  }

  const run = async () => {
    if (items.length === 0) return
    setLoading(true)
    setRecipe(null)
    try {
      const r = await runGeneration('Finding your recipe', () =>
        cookWithIngredients(items, diet),
      )
      setRecipe(r)
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Generation failed', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageIntro
        eyebrow="Cook With Ingredients"
        title="What's in your kitchen?"
        subtitle="Add what you have — ChefMind builds a recipe around it, with smart swaps for anything missing."
      />

      <div className="container-app space-y-4">
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label className="label mb-0" htmlFor="ing">
              Your ingredients
            </label>
            <button
              onClick={fromFridge}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary"
            >
              <Refrigerator className="h-4 w-4" /> Pull from fridge
            </button>
          </div>
          <div className="flex items-center gap-2 rounded-2xl border border-line bg-surface p-1.5 focus-within:border-primary/50 focus-within:ring-4 focus-within:ring-primary/10">
            <input
              id="ing"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ',') {
                  e.preventDefault()
                  add(draft)
                }
              }}
              placeholder="Add an ingredient, press Enter"
              className="h-11 flex-1 bg-transparent px-2 text-base outline-none placeholder:text-subtle"
            />
            <button
              onClick={() => add(draft)}
              className="btn-primary h-11 px-4"
              aria-label="Add ingredient"
            >
              <Plus className="h-5 w-5" />
            </button>
          </div>

          {items.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {items.map((i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft py-2 pl-3.5 pr-2 text-sm font-medium text-primary"
                >
                  {i}
                  <button
                    onClick={() => remove(i)}
                    aria-label={`Remove ${i}`}
                    className="grid h-5 w-5 place-items-center rounded-full hover:bg-orange-200"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        <div>
          <label className="label">Dietary restrictions</label>
          <DietPicker value={diet} onChange={setDiet} />
        </div>

        <button
          onClick={run}
          disabled={loading || items.length === 0}
          className={classNames('btn-primary w-full')}
        >
          <Salad className="h-5 w-5" />
          {loading ? 'Finding a recipe…' : `Cook with ${items.length || 'my'} ingredient${items.length === 1 ? '' : 's'}`}
        </button>
      </div>

      {!recipe && !loading && <AiNotice />}
      {recipe && <RecipeView recipe={recipe} />}
    </div>
  )
}
