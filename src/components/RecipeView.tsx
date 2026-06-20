import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import {
  Clock,
  Flame,
  Users,
  Gauge,
  Bookmark,
  BookmarkCheck,
  ShoppingCart,
  ChefHat,
  Check,
  ShoppingBasket,
} from 'lucide-react'
import type { Recipe } from '@/types'
import { NutritionChart } from './NutritionChart'
import { useStore } from '@/store'
import { useSession } from '@/session'
import { formatMinutes, totalMinutes, classNames } from '@/lib/util'

const DIFF_STYLE: Record<string, string> = {
  Easy: 'bg-emerald-50 text-emerald-700',
  Medium: 'bg-amber-50 text-amber-700',
  Hard: 'bg-rose-50 text-rose-700',
}

export function RecipeView({ recipe }: { recipe: Recipe }) {
  const navigate = useNavigate()
  const saveRecipe = useStore((s) => s.saveRecipe)
  const unsaveRecipe = useStore((s) => s.unsaveRecipe)
  const saved = useStore((s) => s.savedRecipes.some((r) => r.id === recipe.id))
  const addGrocery = useStore((s) => s.addGrocery)
  const setActiveRecipe = useSession((s) => s.setActiveRecipe)
  const toast = useSession((s) => s.toast)

  const addToList = () => {
    const items = recipe.ingredients
      .filter((i) => i.have !== true)
      .map((i) => ({
        name: i.name,
        quantity: i.quantity,
        category: 'Recipe',
      }))
    addGrocery(items)
    toast(`${items.length} items added to your grocery list`, 'success')
  }

  const startCooking = () => {
    setActiveRecipe(recipe)
    navigate('/cook')
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="container-app space-y-5 pb-4"
    >
      {/* Hero */}
      <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-orange-500 to-orange-600 p-6 text-white shadow-lift">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/80">
          {recipe.cuisine}
        </p>
        <h1 className="mt-1 font-display text-[28px] font-semibold leading-tight">
          {recipe.title}
        </h1>
        {recipe.description && (
          <p className="mt-2 text-[15px] leading-relaxed text-white/90">
            {recipe.description}
          </p>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          <Meta icon={<Clock className="h-4 w-4" />} text={`${formatMinutes(recipe.prepMinutes)} prep`} />
          <Meta icon={<Flame className="h-4 w-4" />} text={`${formatMinutes(recipe.cookMinutes)} cook`} />
          <Meta icon={<Users className="h-4 w-4" />} text={`${recipe.servings} servings`} />
        </div>
      </div>

      {/* Quick facts row */}
      <div className="grid grid-cols-3 gap-2.5">
        <Fact label="Total time" value={formatMinutes(totalMinutes(recipe.prepMinutes, recipe.cookMinutes))} icon={<Clock className="h-4 w-4" />} />
        <Fact label="Difficulty" value={recipe.difficulty} icon={<Gauge className="h-4 w-4" />} badge={DIFF_STYLE[recipe.difficulty]} />
        <Fact label="Calories" value={`${recipe.nutrition.calories}`} icon={<Flame className="h-4 w-4" />} />
      </div>

      {/* Diet tags */}
      {recipe.dietTags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {recipe.dietTags.map((t) => (
            <span
              key={t}
              className="inline-flex items-center gap-1 rounded-full bg-accent/10 px-3 py-1 text-xs font-semibold text-accent"
            >
              <Check className="h-3 w-3" />
              {t}
            </span>
          ))}
        </div>
      )}

      {/* Nutrition */}
      <section>
        <NutritionChart n={recipe.nutrition} />
      </section>

      {/* Ingredients */}
      <section className="card p-5">
        <h2 className="mb-3 font-display text-lg font-semibold">Ingredients</h2>
        <ul className="space-y-2.5">
          {recipe.ingredients.map((ing, i) => (
            <li key={i} className="flex items-start gap-3">
              <span
                className={classNames(
                  'mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full',
                  ing.have === true
                    ? 'bg-accent/15 text-accent'
                    : ing.have === false
                      ? 'bg-orange-100 text-primary'
                      : 'bg-orange-50 text-primary',
                )}
              >
                {ing.have === true ? (
                  <Check className="h-3 w-3" />
                ) : ing.have === false ? (
                  <ShoppingBasket className="h-3 w-3" />
                ) : (
                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                )}
              </span>
              <div className="flex-1">
                <span className="text-[15px] text-ink">
                  {ing.quantity && (
                    <span className="font-medium tabular-nums">{ing.quantity} </span>
                  )}
                  {ing.name}
                </span>
                {ing.substitute && ing.have === false && (
                  <p className="text-xs text-muted">
                    No {ing.name}? Try {ing.substitute}.
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>

        {recipe.missing && recipe.missing.length > 0 && (
          <div className="mt-4 rounded-xl bg-orange-50 p-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">
              You’ll need to buy
            </p>
            <p className="mt-1 text-sm text-ink">{recipe.missing.join(', ')}</p>
          </div>
        )}
      </section>

      {/* Steps */}
      <section className="card p-5">
        <h2 className="mb-4 font-display text-lg font-semibold">
          Method
          <span className="ml-2 text-sm font-normal text-subtle">
            {recipe.steps.length} steps
          </span>
        </h2>
        <ol className="space-y-4">
          {recipe.steps.map((step, i) => (
            <li key={i} className="flex gap-3.5">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-primary text-sm font-semibold text-primary-fg tabular-nums">
                {i + 1}
              </span>
              <p className="pt-0.5 text-[15px] leading-relaxed text-ink">{step}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Actions */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          onClick={() => {
            if (saved) {
              unsaveRecipe(recipe.id)
              toast('Removed from saved', 'info')
            } else {
              saveRecipe(recipe)
              toast('Recipe saved', 'success')
            }
          }}
          className={saved ? 'btn-outline' : 'btn-ghost'}
        >
          {saved ? (
            <>
              <BookmarkCheck className="h-5 w-5" /> Saved
            </>
          ) : (
            <>
              <Bookmark className="h-5 w-5" /> Save
            </>
          )}
        </button>
        <button onClick={addToList} className="btn-outline">
          <ShoppingCart className="h-5 w-5" /> Add to list
        </button>
      </div>
      <button onClick={startCooking} className="btn-primary w-full">
        <ChefHat className="h-5 w-5" /> Start step-by-step cooking
      </button>
    </motion.article>
  )
}

function Meta({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-[13px] font-medium backdrop-blur">
      {icon}
      {text}
    </span>
  )
}

function Fact({
  label,
  value,
  icon,
  badge,
}: {
  label: string
  value: string
  icon: React.ReactNode
  badge?: string
}) {
  return (
    <div className="card flex flex-col gap-1 p-3.5">
      <span className="text-primary">{icon}</span>
      <span
        className={classNames(
          'font-display text-base font-semibold leading-tight',
          badge && `inline-block w-fit rounded-md px-1.5 ${badge}`,
        )}
      >
        {value}
      </span>
      <span className="text-[11px] font-medium uppercase tracking-wide text-muted">
        {label}
      </span>
    </div>
  )
}
