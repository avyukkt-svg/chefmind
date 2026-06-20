import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CalendarDays, Sparkles, ShoppingCart, Bookmark } from 'lucide-react'
import { generateMealPlan } from '@/lib/ai'
import type { DietTag, MealPlan } from '@/types'
import { useStore } from '@/store'
import { useSession } from '@/session'
import { PageIntro, DietPicker, AiNotice } from '@/components/common'
import { SmartInput } from '@/components/SmartInput'
import { classNames } from '@/lib/util'

const SLOT_COLORS: Record<string, string> = {
  Breakfast: 'bg-amber-50 text-amber-700',
  Lunch: 'bg-emerald-50 text-emerald-700',
  Dinner: 'bg-orange-50 text-primary',
  Snack: 'bg-violet-50 text-violet-700',
}

export default function Planner() {
  const navigate = useNavigate()
  const prefs = useStore((s) => s.prefs)
  const saveMealPlan = useStore((s) => s.saveMealPlan)
  const addGrocery = useStore((s) => s.addGrocery)
  const toast = useSession((s) => s.toast)
  const runGeneration = useSession((s) => s.runGeneration)

  const [cuisine, setCuisine] = useState(prefs.favoriteCuisines[0] ?? '')
  const [diet, setDiet] = useState<DietTag[]>(prefs.diet)
  const [meals, setMeals] = useState(3)
  const [loading, setLoading] = useState(false)
  const [plan, setPlan] = useState<MealPlan | null>(null)

  const run = async () => {
    setLoading(true)
    setPlan(null)
    try {
      const p = await runGeneration('Planning your week', () =>
        generateMealPlan(cuisine, diet, meals),
      )
      setPlan(p)
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Planning failed', 'error')
    } finally {
      setLoading(false)
    }
  }

  const save = () => {
    if (!plan) return
    saveMealPlan(plan)
    toast('Meal plan saved', 'success')
  }

  const addAllGrocery = () => {
    if (!plan) return
    addGrocery(
      plan.grocery.map((g) => ({
        name: g.name,
        quantity: g.quantity,
        category: g.category,
      })),
    )
    toast(`${plan.grocery.length} items added to grocery list`, 'success')
    navigate('/app/grocery')
  }

  const weeklyCalories = plan
    ? Math.round(
        plan.days.reduce(
          (sum, d) => sum + d.meals.reduce((s, m) => s + m.calories, 0),
          0,
        ) / (plan.days.length || 1),
      )
    : 0

  return (
    <div className="space-y-6">
      <PageIntro
        eyebrow="Weekly Meal Planner"
        title="Plan your week"
        subtitle="A balanced 7-day plan with macros and a ready-to-shop grocery list."
      />

      <div className="container-app space-y-4">
        <div>
          <label className="label" htmlFor="cuisine">
            Cuisine preference
          </label>
          <SmartInput
            id="cuisine"
            value={cuisine}
            onValueChange={setCuisine}
            placeholder="e.g. Mediterranean, Indian, varied"
            className="field"
          />
        </div>

        <div>
          <label className="label">Meals per day</label>
          <div className="flex gap-2">
            {[2, 3, 4].map((n) => (
              <button
                key={n}
                onClick={() => setMeals(n)}
                className={classNames('chip flex-1 justify-center', meals === n && 'chip-on')}
              >
                {n} meals
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="label">Dietary restrictions</label>
          <DietPicker value={diet} onChange={setDiet} />
        </div>

        <button onClick={run} disabled={loading} className="btn-primary w-full">
          <Sparkles className={classNames('h-5 w-5', loading && 'animate-pulse')} />
          {loading ? 'Building your week…' : 'Generate meal plan'}
        </button>
      </div>

      {!plan && !loading && <AiNotice />}

      {plan && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className="container-app">
            <div className="card flex items-center justify-between p-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                  Avg / day
                </p>
                <p className="font-display text-2xl font-semibold tabular-nums">
                  {weeklyCalories} <span className="text-base font-normal text-muted">kcal</span>
                </p>
              </div>
              <div className="flex gap-2">
                <button onClick={save} className="btn-outline px-3" aria-label="Save plan">
                  <Bookmark className="h-5 w-5" />
                </button>
                <button onClick={addAllGrocery} className="btn-ghost px-4">
                  <ShoppingCart className="h-5 w-5" /> Shop
                </button>
              </div>
            </div>
          </div>

          <div className="container-app space-y-3">
            {plan.days.map((day) => (
              <div key={day.day} className="card overflow-hidden">
                <div className="flex items-center gap-2 border-b border-line bg-orange-50/40 px-4 py-2.5">
                  <CalendarDays className="h-4 w-4 text-primary" />
                  <h3 className="font-display text-base font-semibold">{day.day}</h3>
                  <span className="ml-auto text-xs tabular-nums text-muted">
                    {day.meals.reduce((s, m) => s + m.calories, 0)} kcal
                  </span>
                </div>
                <ul className="divide-y divide-line">
                  {day.meals.map((m, i) => (
                    <li key={i} className="flex items-center gap-3 px-4 py-3">
                      <span
                        className={classNames(
                          'inline-block w-[72px] shrink-0 rounded-full px-2 py-1 text-center text-[11px] font-semibold',
                          SLOT_COLORS[m.slot] ?? 'bg-slate-100 text-slate-600',
                        )}
                      >
                        {m.slot}
                      </span>
                      <div className="flex-1">
                        <div className="text-[15px] font-medium leading-snug text-ink">
                          {m.title}
                        </div>
                        <div className="text-xs tabular-nums text-muted">
                          {m.calories} kcal · P {m.protein}g · C {m.carbs}g · F {m.fat}g
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  )
}
