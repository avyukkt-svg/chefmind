import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ChefHat, Sparkles, Minus, Plus, AlertCircle } from 'lucide-react'
import { generateRecipe, correctText, RecipeNotFoundError } from '@/lib/ai'
import type { DietTag, Recipe } from '@/types'
import { useStore } from '@/store'
import { useSession } from '@/session'
import { PageIntro, DietPicker, AiNotice } from '@/components/common'
import { SmartTextarea } from '@/components/SmartInput'
import { RecipeView } from '@/components/RecipeView'

export default function Generate() {
  const [params] = useSearchParams()
  const prefs = useStore((s) => s.prefs)
  const toast = useSession((s) => s.toast)
  const runGeneration = useSession((s) => s.runGeneration)

  const [query, setQuery] = useState(params.get('q') ?? '')
  const [diet, setDiet] = useState<DietTag[]>(prefs.diet)
  const [servings, setServings] = useState(prefs.defaultServings)
  const [loading, setLoading] = useState(false)
  const [recipe, setRecipe] = useState<Recipe | null>(null)
  const [notFound, setNotFound] = useState(false)

  const run = async (q: string) => {
    const term = q.trim()
    if (!term) return
    setLoading(true)
    setNotFound(false)
    setRecipe(null)
    try {
      const r = await runGeneration('Crafting your recipe', async () => {
        // Autocorrect the dish/cuisine the user typed before generating.
        const corrected = await correctText(term)
        if (corrected !== term) setQuery(corrected)
        return generateRecipe(corrected, diet, servings)
      })
      setRecipe(r)
    } catch (e) {
      if (e instanceof RecipeNotFoundError) {
        setNotFound(true)
      } else {
        toast(e instanceof Error ? e.message : 'Generation failed', 'error')
      }
    } finally {
      setLoading(false)
    }
  }

  // Auto-run when arriving with ?q=
  useEffect(() => {
    const q = params.get('q')
    if (q) void run(q)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="space-y-6">
      <PageIntro
        eyebrow="AI Recipe Generator"
        title="Cook any dish"
        subtitle="Enter a dish, a cuisine, or describe the meal you're craving."
      />

      <div className="container-app space-y-4">
        <div>
          <label className="label" htmlFor="dish">
            Dish, cuisine, or craving
          </label>
          <SmartTextarea
            id="dish"
            value={query}
            onValueChange={setQuery}
            rows={2}
            placeholder="e.g. authentic Neapolitan pizza, or a light summer pasta"
            className="field resize-none"
          />
        </div>

        <div>
          <label className="label">Servings</label>
          <div className="inline-flex items-center gap-3 rounded-2xl border border-line bg-surface p-1.5">
            <button
              onClick={() => setServings((s) => Math.max(1, s - 1))}
              className="grid h-10 w-10 place-items-center rounded-xl bg-primary-soft text-primary"
              aria-label="Fewer servings"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-8 text-center font-display text-xl font-semibold tabular-nums">
              {servings}
            </span>
            <button
              onClick={() => setServings((s) => Math.min(12, s + 1))}
              className="grid h-10 w-10 place-items-center rounded-xl bg-primary-soft text-primary"
              aria-label="More servings"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div>
          <label className="label">Dietary restrictions</label>
          <DietPicker value={diet} onChange={setDiet} />
        </div>

        <button
          onClick={() => run(query)}
          disabled={loading || !query.trim()}
          className="btn-primary w-full"
        >
          {loading ? (
            <>
              <Sparkles className="h-5 w-5 animate-pulse" /> Cooking up your recipe…
            </>
          ) : (
            <>
              <ChefHat className="h-5 w-5" /> Generate recipe
            </>
          )}
        </button>
      </div>

      {!recipe && !loading && !notFound && <AiNotice />}

      {notFound && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="container-app"
        >
          <div className="card flex flex-col items-center gap-3 p-7 text-center">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-orange-50 text-primary">
              <AlertCircle className="h-7 w-7" />
            </span>
            <p className="font-display text-lg font-semibold text-ink">
              This recipe does not exist.
            </p>
            <p className="text-sm text-muted">Please enter another dish.</p>
          </div>
        </motion.div>
      )}

      {recipe && <RecipeView recipe={recipe} />}
    </div>
  )
}
